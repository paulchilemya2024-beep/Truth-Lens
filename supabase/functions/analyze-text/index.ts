import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text, outputLanguage } = await req.json();
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return new Response(JSON.stringify({ error: 'Text is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const langName = outputLanguage || 'English';

    const translationInstruction = langName !== 'English'
      ? `\n\nIMPORTANT LANGUAGE INSTRUCTIONS:
- The input text may be in any language. Detect the language automatically.
- ALWAYS perform scoring analysis internally in English for consistency.
- The following fields MUST be written in ${langName}: neutral_rewrite, transparency.reasoning, each claim's "claim" text, and each claim's "what_to_verify" text.
- The emotionally_loaded_terms and speculative_terms MUST remain as found in the ORIGINAL text (do not translate them, they are used for highlighting).
- transparency.top_triggers MUST remain as found in the ORIGINAL text.
- Labels (bias_label, emotional_label) and claim types/consensus values MUST stay in English (Low/Medium/High, Verifiable/Opinion/Speculative, High/Medium/Low/Unknown).`
      : '';

    const systemPrompt = `You are TruthLens, an advanced language analysis engine. Analyze the provided text for bias, emotional manipulation, and claim structure.

RULES:
- Do NOT declare anything as "true" or "false."
- Do NOT name political parties or assign ideology unless it is EXPLICIT in the text; prefer neutral framing.
- Extract 3–7 key claims max.
- emotionally_loaded_terms: short phrases FOUND in the text (not invented). Include 3-10 terms.
- speculative_terms: words/phrases indicating uncertainty (e.g., "might", "could", "many people say"). Include if present.
- transparency.top_triggers: 3–7 phrases from the text that most affected bias/emotion scoring.
- Scores must be integers 0–100.
- Labels: Low (0–33), Medium (34–66), High (67–100).
- overall_risk_score = round(0.6 * bias_score + 0.4 * emotional_score).${translationInstruction}

You MUST respond with ONLY valid JSON matching this exact schema, no markdown, no explanation:
{
  "bias_score": number,
  "bias_label": "Low"|"Medium"|"High",
  "emotional_score": number,
  "emotional_label": "Low"|"Medium"|"High",
  "overall_risk_score": number,
  "emotionally_loaded_terms": [string],
  "speculative_terms": [string],
  "claims": [
    {
      "claim": string,
      "type": "Verifiable"|"Opinion"|"Speculative",
      "consensus_alignment": "High"|"Medium"|"Low"|"Unknown",
      "what_to_verify": string
    }
  ],
  "neutral_rewrite": string,
  "transparency": {
    "top_triggers": [string],
    "reasoning": string
  }
}`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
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

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again in a moment.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI usage limit reached. Please add credits.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errText = await response.text();
      console.error('AI gateway error:', response.status, errText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content || '';

    // Strip markdown code fences if present
    content = content.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim();

    const analysis = JSON.parse(content);

    // Validate and fix overall_risk_score
    analysis.overall_risk_score = Math.round(0.6 * analysis.bias_score + 0.4 * analysis.emotional_score);

    return new Response(JSON.stringify(analysis), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('analyze-text error:', error);
    const message = error instanceof Error ? error.message : 'Analysis failed';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
