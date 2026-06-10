import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

function extractSentences(text: string, max = 5): string[] {
  return text
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 20)
    .slice(0, max);
}

function extractKeywords(text: string, max = 5): string {
  const stop = new Set(['the','a','an','is','are','was','were','be','been','being','have','has','had','do','does','did','will','would','could','should','may','might','shall','can','and','but','or','nor','for','yet','so','in','on','at','to','from','by','with','of','that','this','these','those','it','its','not','no','if','then','than','what','which','who','whom','how','when','where','why','very','really','just','also','about','said','says','new','many','some','all','more','most','other','into','over','after','before','between','under','such','only']);
  const words = text.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter(w => w.length > 3 && !stop.has(w));
  const freq: Record<string, number> = {};
  words.forEach(w => { freq[w] = (freq[w] || 0) + 1; });
  return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, max).map(e => e[0]).join(' ');
}

function getLabel(score: number): "Low" | "Medium" | "High" {
  if (score <= 33) return "Low";
  if (score <= 66) return "Medium";
  return "High";
}

function getTCSLabel(score: number): "LOW CREDIBILITY" | "MODERATE" | "HIGH CREDIBILITY" {
  if (score <= 40) return "LOW CREDIBILITY";
  if (score <= 65) return "MODERATE";
  return "HIGH CREDIBILITY";
}

// 1. MBFC Source Lookup
async function lookupSource(sourceName: string) {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    const { data } = await supabase
      .from('mbfc_sources')
      .select('*')
      .ilike('source_name', `%${sourceName}%`)
      .limit(1)
      .maybeSingle();

    if (data) {
      return {
        score: data.credibility_score,
        found: true,
        rating: data.factual_reporting,
        bias_rating: data.bias_rating || 'Unknown',
        name: data.source_name,
      };
    }
    return { score: 50, found: false, rating: 'NOT FOUND', bias_rating: 'Unknown', name: sourceName };
  } catch (e) {
    console.error('MBFC lookup error:', e);
    return { score: 50, found: false, rating: 'ERROR', bias_rating: 'Unknown', name: sourceName };
  }
}

// 2. Google Fact Check
async function factCheckClaims(sentences: string[]) {
  const apiKey = Deno.env.get('GOOGLE_FACT_CHECK_API_KEY');
  if (!apiKey) return { score: 50, results: [] };

  try {
    const results: Record<string, unknown>[] = [];
    let trueCount = 0;
    let totalChecked = 0;

    for (const sentence of sentences.slice(0, 3)) {
      const url = `https://factchecktools.googleapis.com/v1alpha1/claims:search?query=${encodeURIComponent(sentence)}&key=${apiKey}&languageCode=en`;
      const resp = await fetch(url);
      if (!resp.ok) { await resp.text(); continue; }
      const data = await resp.json();

      if (data.claims && data.claims.length > 0) {
        for (const claim of data.claims.slice(0, 2)) {
          const review = claim.claimReview?.[0];
          if (!review) continue;
          totalChecked++;
          const rating = (review.textualRating || '').toLowerCase();
          if (rating.includes('true') || rating.includes('correct') || rating.includes('accurate')) {
            trueCount++;
          }
          results.push({
            claim_text: claim.text || sentence,
            claimant: claim.claimant,
            rating: review.textualRating || 'Unknown',
            publisher: review.publisher?.name || 'Unknown',
            url: review.url,
          });
        }
      }
    }

    const score = totalChecked > 0 ? Math.round((trueCount / totalChecked) * 100) : 50;
    return { score, results };
  } catch (e) {
    console.error('Fact check error:', e);
    return { score: 50, results: [] };
  }
}

// 3. NewsAPI Cross-Source Consensus
async function crossSourceConsensus(keywords: string) {
  const apiKey = Deno.env.get('NEWSAPI_KEY');
  if (!apiKey) return { score: 50, count: 0 };

  try {
    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(keywords)}&sortBy=relevancy&pageSize=20&apiKey=${apiKey}`;
    const resp = await fetch(url);
    if (!resp.ok) { await resp.text(); return { score: 50, count: 0 }; }
    const data = await resp.json();

    const domains = new Set<string>();
    if (data.articles) {
      for (const article of data.articles) {
        if (article.source?.name) domains.add(article.source.name.toLowerCase());
      }
    }

    const count = domains.size;
    let score: number;
    if (count >= 8) score = 95;
    else if (count >= 5) score = 75;
    else if (count >= 3) score = 55;
    else if (count >= 1) score = 30;
    else score = 10;

    return { score, count };
  } catch (e) {
    console.error('NewsAPI error:', e);
    return { score: 50, count: 0 };
  }
}

// 4. Anthropic Claude Bias Analysis
async function analyzeBias(text: string) {
  const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not configured');

  try {
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 512,
        messages: [{
          role: 'user',
          content: `Analyze this text for language bias and framing. Score from 0 (completely neutral, balanced) to 100 (highly biased, one-sided framing). Consider: loaded language, one-sided presentation, emotional manipulation, missing context, framing techniques. Respond with ONLY a JSON object: {"bias_score": number, "top_bias_phrases": [string]}

Text: ${text.slice(0, 3000)}`
        }],
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      console.error('Anthropic error:', resp.status, errText);
      return { score: 50, phrases: [] };
    }

    const data = await resp.json();
    const content = data.content?.[0]?.text || '';
    const cleaned = content.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    return {
      score: Math.max(0, Math.min(100, Math.round(parsed.bias_score || 50))),
      phrases: parsed.top_bias_phrases || [],
    };
  } catch (e) {
    console.error('Anthropic bias error:', e);
    return { score: 50, phrases: [] };
  }
}

// 5. Lovable AI (Gemini) for text analysis
async function analyzeTextWithAI(text: string, outputLanguage: string) {
  const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
  if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY is not configured');

  const langInstruction = outputLanguage !== 'English'
    ? `\nIMPORTANT: Write neutral_rewrite, transparency.reasoning, each claim's "claim" text, and each claim's "what_to_verify" in ${outputLanguage}. Keep emotionally_loaded_terms and speculative_terms in the ORIGINAL language. Labels must stay English.`
    : '';

  const systemPrompt = `You are TruthLens, an advanced language analysis engine. Analyze text for emotional manipulation and claim structure.

RULES:
- Do NOT declare anything as "true" or "false."
- Do NOT name political parties or assign ideology unless EXPLICIT in text.
- Extract 3–7 key claims max.
- emotionally_loaded_terms: 3-10 short phrases FOUND in text.
- speculative_terms: words/phrases indicating uncertainty.
- transparency.top_triggers: 3–7 phrases that most affected scoring.
- emotional_score: integer 0–100 measuring emotional manipulation.
- Labels: Low (0–33), Medium (34–66), High (67–100).
- summary_bullets: 3-4 short bullet points summarizing key claims and conclusions in plain, student-friendly language.
- main_topic: the article's subject in one short phrase.
- sentiment: the article's overall tone — must be one of "Neutral", "Positive", "Negative", or "Alarmist".
- verdict: one plain-English sentence summarizing the credibility assessment (e.g., "This article appears credible but contains some bias worth noting.").${langInstruction}

Respond with ONLY valid JSON:
{
  "emotional_score": number,
  "emotionally_loaded_terms": [string],
  "speculative_terms": [string],
  "claims": [{"claim": string, "type": "Verifiable"|"Opinion"|"Speculative", "consensus_alignment": "High"|"Medium"|"Low"|"Unknown", "what_to_verify": string}],
  "neutral_rewrite": string,
  "transparency": {"top_triggers": [string], "reasoning": string},
  "summary_bullets": [string],
  "main_topic": string,
  "sentiment": "Neutral"|"Positive"|"Negative"|"Alarmist",
  "verdict": string
}`;

  const resp = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'google/gemini-3-flash-preview',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Analyze this text:\n\n${text}` },
      ],
      temperature: 0.3,
    }),
  });

  if (!resp.ok) {
    if (resp.status === 429) throw new Error('RATE_LIMIT');
    if (resp.status === 402) throw new Error('CREDITS_EXHAUSTED');
    const errText = await resp.text();
    console.error('AI gateway error:', resp.status, errText);
    throw new Error(`AI gateway error: ${resp.status}`);
  }

  const data = await resp.json();
  let content = data.choices?.[0]?.message?.content || '';
  content = content.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim();
  return JSON.parse(content);
}

const DAILY_LIMIT = 20;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // ---- Auth: optional. Guests can analyze (gated by client). Signed-in users are rate-limited + saved. ----
    const authHeader = req.headers.get('Authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const admin = createClient(supabaseUrl, serviceKey);

    let userId: string | null = null;
    if (token) {
      const { data: userData } = await admin.auth.getUser(token);
      if (userData?.user) userId = userData.user.id;
    }

    if (userId) {
      // Rate limit: 20 analyses per rolling 24h for signed-in users
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count, error: countErr } = await admin
        .from('analyses')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('created_at', since);
      if (countErr) console.error('rate-limit count error:', countErr);
      if ((count ?? 0) >= DAILY_LIMIT) {
        return new Response(JSON.stringify({
          error: `Daily limit reached — you've run ${DAILY_LIMIT} analyses in the last 24 hours. Try again later.`,
        }), {
          status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    const { sourceName, articleText, outputLanguage } = await req.json();
    if (!articleText || typeof articleText !== 'string' || articleText.trim().length === 0) {
      return new Response(JSON.stringify({ error: 'Article text is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const sentences = extractSentences(articleText);
    const keywords = extractKeywords(articleText);
    const langName = outputLanguage || 'English';

    // Run all analyses in parallel
    const [sourceResult, biasResult, aiResult, factCheckResult, consensusResult] = await Promise.all([
      sourceName ? lookupSource(sourceName) : Promise.resolve({ score: 50, found: false, rating: 'NOT PROVIDED', bias_rating: 'Unknown', name: '' }),
      analyzeBias(articleText),
      analyzeTextWithAI(articleText, langName),
      factCheckClaims(sentences),
      crossSourceConsensus(keywords),
    ]);

    const biasScore = biasResult.score;
    const emotionalScore = Math.max(0, Math.min(100, Math.round(aiResult.emotional_score || 50)));

    // Compute TCS
    const tcs = Math.round(
      (0.35 * sourceResult.score) +
      (0.25 * factCheckResult.score) +
      (0.25 * consensusResult.score) +
      (0.15 * (100 - biasScore))
    );

    // Merge fact check results into claims
    const claims = (aiResult.claims || []).map((claim: Record<string, unknown>, i: number) => ({
      ...claim,
      fact_check: factCheckResult.results[i] || undefined,
    }));

    const result = {
      tcs,
      tcs_label: getTCSLabel(tcs),
      source_score: sourceResult.score,
      source_name: sourceResult.name,
      source_found: sourceResult.found,
      source_rating: sourceResult.rating,
      source_bias_rating: sourceResult.bias_rating,
      claim_match_score: factCheckResult.score,
      fact_check_results: factCheckResult.results,
      cross_consensus_score: consensusResult.score,
      cross_source_count: consensusResult.count,
      bias_score: biasScore,
      bias_label: getLabel(biasScore),
      emotional_score: emotionalScore,
      emotional_label: getLabel(emotionalScore),
      overall_risk_score: tcs,
      emotionally_loaded_terms: aiResult.emotionally_loaded_terms || [],
      speculative_terms: aiResult.speculative_terms || [],
      claims,
      neutral_rewrite: aiResult.neutral_rewrite || '',
      transparency: {
        top_triggers: [...(aiResult.transparency?.top_triggers || []), ...biasResult.phrases].slice(0, 7),
        reasoning: aiResult.transparency?.reasoning || '',
      },
      summary_bullets: aiResult.summary_bullets || [],
      main_topic: aiResult.main_topic || '',
      sentiment: aiResult.sentiment || 'Neutral',
      verdict: aiResult.verdict || '',
    };

    // Save to history only for signed-in users (non-fatal on error)
    if (userId) {
      const { error: insertErr } = await admin.from('analyses').insert({
        user_id: userId,
        input_text: articleText,
        source_name: sourceName ?? null,
        result,
      });
      if (insertErr) console.error('history insert error:', insertErr);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('analyze-credibility error:', error);
    const message = error instanceof Error ? error.message : 'Analysis failed';

    if (message === 'RATE_LIMIT') {
      return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again in a moment.' }), {
        status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (message === 'CREDITS_EXHAUSTED') {
      return new Response(JSON.stringify({ error: 'AI usage limit reached. Please add credits.' }), {
        status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
