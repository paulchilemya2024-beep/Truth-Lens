import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const apiKey = Deno.env.get('NEWSAPI_KEY');
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'NewsAPI not configured' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const url = new URL(req.url);
    const category = url.searchParams.get('category') || 'general';
    const country = url.searchParams.get('country') || 'us';

    const resp = await fetch(
      `https://newsapi.org/v2/top-headlines?country=${country}&category=${category}&pageSize=20&apiKey=${apiKey}`
    );
    if (!resp.ok) {
      const text = await resp.text();
      console.error('NewsAPI error:', resp.status, text);
      return new Response(JSON.stringify({ error: 'Failed to load news' }), {
        status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const data = await resp.json();
    const articles = (data.articles || [])
      .filter((a: Record<string, unknown>) => a.title && a.title !== '[Removed]' && (a.description || a.content))
      .map((a: Record<string, unknown>) => ({
        title: a.title,
        description: a.description || '',
        content: a.content || a.description || '',
        url: a.url,
        source: a.source?.name || 'Unknown',
        image: a.urlToImage || null,
        publishedAt: a.publishedAt,
      }));

    return new Response(JSON.stringify({ articles }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('recent-news error:', e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Failed' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
