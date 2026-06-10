import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const SOCIAL_JUNK = /^(facebook|twitter|tweet|threads|email|link|share|print|comment|subscribe|sign up|log in|newsletter|advertisement|sponsored|related|trending|popular|follow us|more from|read more|next article|previous|tags?:|topics?:|categories?:|photo:|image:|caption:|credit:|getty|shutterstock|ap photo|reuters|afp)$/i;

const NAV_WORDS = /^(home|about|contact|privacy|terms|menu|search|login|register|sign in|close|open|skip|back|next|previous|more|less|show|hide|expand|collapse|loading|advertisement|ad|sponsored)$/i;

function isJunkLine(line: string): boolean {
  const trimmed = line.trim();
  if (trimmed.length < 40) return true;
  if (SOCIAL_JUNK.test(trimmed)) return true;
  if (NAV_WORDS.test(trimmed)) return true;
  // Lines that are just social platform names mixed together
  if (/^[\s,|·•\-/]*(facebook|twitter|tweet|threads|email|link|whatsapp|linkedin|pinterest|reddit|telegram|instagram|tiktok|youtube|snapchat|print|share|copy)[\s,|·•\-/]*$/i.test(trimmed)) return true;
  // Lines with mostly non-letter characters (UI fragments)
  const letterRatio = (trimmed.match(/[a-zA-Z]/g) || []).length / trimmed.length;
  if (letterRatio < 0.5 && trimmed.length < 80) return true;
  // Must contain at least one space (prose has words)
  if (!trimmed.includes(' ')) return true;
  return false;
}

function extractText(html: string): { title: string; text: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : '';

  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<nav[\s\S]*?<\/nav>/gi, '')
    .replace(/<footer[\s\S]*?<\/footer>/gi, '')
    .replace(/<header[\s\S]*?<\/header>/gi, '')
    .replace(/<aside[\s\S]*?<\/aside>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '')
    .replace(/<figcaption[\s\S]*?<\/figcaption>/gi, '')
    .replace(/<figure[\s\S]*?<\/figure>/gi, '')
    .replace(/<button[\s\S]*?<\/button>/gi, '')
    .replace(/<form[\s\S]*?<\/form>/gi, '')
    .replace(/<select[\s\S]*?<\/select>/gi, '')
    .replace(/<input[^>]*>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  // Try to extract from <article> tag first
  const articleMatch = cleaned.match(/<article[\s\S]*?>([\s\S]*?)<\/article>/i);
  const content = articleMatch ? articleMatch[1] : cleaned;

  const text = content
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<\/h[1-6]>/gi, '\n\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m: string, code: string) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_m: string, code: string) => String.fromCharCode(parseInt(code, 16)))
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+/g, ' ')
    .split('\n')
    .map(line => line.trim())
    .filter(line => !isJunkLine(line))
    .join('\n')
    .trim();

  return { title, text };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();

    if (!url || typeof url !== 'string') {
      return new Response(JSON.stringify({
        title: '', source: '', extracted_text: '',
        error: 'Please enter a valid article link.',
      }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const trimmedUrl = url.trim();
    if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://')) {
      return new Response(JSON.stringify({
        title: '', source: '', extracted_text: '',
        error: 'Please enter a valid article link.',
      }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    let hostname: string;
    try { hostname = new URL(trimmedUrl).hostname; }
    catch {
      return new Response(JSON.stringify({
        title: '', source: '', extracted_text: '',
        error: 'Please enter a valid article link.',
      }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const response = await fetch(trimmedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; TruthLens/1.0)',
        'Accept': 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
    });

    if (!response.ok) {
      return new Response(JSON.stringify({
        title: '', source: hostname, extracted_text: '',
        error: 'This site prevents automatic reading. Please copy and paste the article text instead.',
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const html = await response.text();
    const { title, text } = extractText(html);

    return new Response(JSON.stringify({
      title: title || 'Untitled Article',
      source: hostname,
      extracted_text: text,
      error: null,
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('fetch-article error:', error);
    return new Response(JSON.stringify({
      title: '', source: '', extracted_text: '',
      error: 'This site prevents automatic reading. Please copy and paste the article text instead.',
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
