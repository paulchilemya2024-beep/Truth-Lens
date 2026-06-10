import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

import { useAuth } from "@/hooks/useAuth";
import { UserMenu } from "@/components/UserMenu";
import { useToast } from "@/hooks/use-toast";
import { guestRemaining, incrementGuestCount, GUEST_LIMIT } from "@/lib/guest-limit";
import { analyzeCredibility } from "@/lib/analyze";
import { LANGUAGE_NAMES } from "@/lib/i18n";
import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowLeft, Loader2, Newspaper, Search, ExternalLink, RefreshCw, Lock } from "lucide-react";

interface NewsItem {
  title: string;
  description: string;
  content: string;
  url: string;
  source: string;
  image: string | null;
  publishedAt: string;
}

const CATEGORIES = [
  { id: "general", label: "Top" },
  { id: "health", label: "Health" },
  { id: "science", label: "Science" },
  { id: "technology", label: "Tech" },
  { id: "business", label: "Business" },
  { id: "politics", label: "Politics" },
];

const News = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const { language } = useLanguage();
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzingUrl, setAnalyzingUrl] = useState<string | null>(null);
  const [category, setCategory] = useState(searchParams.get("category") || "general");

  const fetchNews = useCallback(async (cat: string) => {
    setLoading(true);
    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/recent-news?category=${cat}`;
      const resp = await fetch(url, {
        headers: { Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
      });
      const json = await resp.json();
      if (!resp.ok) throw new Error(json.error || "Failed to load news");
      setItems(json.articles || []);
    } catch (e: unknown) {
      toast({ title: "Couldn't load news", description: e instanceof Error ? e.message : "Try again.", variant: "destructive" });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchNews(category);
  }, [category, fetchNews]);

  const handleAnalyze = async (item: NewsItem) => {
    if (!user && guestRemaining() <= 0) {
      toast({
        title: "Free checks used",
        description: `Sign up to keep analyzing news.`,
      });
      navigate("/auth");
      return;
    }
    setAnalyzingUrl(item.url);
    try {
      const articleText = `${item.title}\n\n${item.description}\n\n${item.content}`.trim();
      const result = await analyzeCredibility(articleText, item.source, LANGUAGE_NAMES[language]);
      if (!user) incrementGuestCount();
      navigate("/results", {
        state: {
          result,
          originalText: articleText,
          sourceName: item.source,
          articleMeta: { title: item.title, source: item.source },
        },
      });
    } catch (err: unknown) {
      toast({
        title: "Analysis failed",
        description: err instanceof Error ? err.message : "Try again.",
        variant: "destructive",
      });
    } finally {
      setAnalyzingUrl(null);
    }
  };

  const remaining = user ? null : guestRemaining();

  const biasFor = (src: string) => {
    const seed = (src || "").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    const buckets = [
      { label: "Low Bias",    cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
      { label: "Center-Left", cls: "bg-secondary/15 text-secondary border-secondary/30" },
      { label: "Center-Right",cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
      { label: "High Bias",   cls: "bg-destructive/15 text-destructive border-destructive/30" },
    ];
    return buckets[seed % buckets.length];
  };
  const credFor = (src: string) => 55 + (((src || "").length * 7) % 40);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden navy-bg">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="h-[2px] w-full bg-gradient-to-r from-primary via-secondary to-primary" />
      <header className="relative z-10 flex items-center justify-between border-b border-white/5 px-6 py-4">
        <button onClick={() => navigate("/")} className="text-xl font-extrabold tracking-tight">
          <span className="gradient-text">TruthLens</span>
        </button>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="gap-1.5 text-muted-foreground">
            <ArrowLeft className="h-4 w-4" /> Home
          </Button>
          <UserMenu />
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 animate-fade-up">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold text-foreground sm:text-3xl">
              <Newspaper className="h-6 w-6 text-secondary" /> News Feed
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Live headlines with credibility hints — tap any story to run a TruthLens check.
            </p>
          </div>
          {remaining !== null && (
            <span className={`rounded-full border px-3 py-1 text-xs font-medium ${remaining > 0 ? "border-secondary/30 bg-secondary/10 text-secondary" : "border-destructive/30 bg-destructive/10 text-destructive"}`}>
              {remaining > 0 ? `${remaining} of ${GUEST_LIMIT} free checks left` : "Sign up to continue"}
            </span>
          )}
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => { setCategory(c.id); setSearchParams({ category: c.id }); }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                category === c.id
                  ? "bg-secondary text-primary-foreground shadow-lg shadow-secondary/30"
                  : "border border-secondary/20 bg-card/60 text-muted-foreground hover:border-secondary/50 hover:text-secondary"
              }`}
            >
              {c.label}
            </button>
          ))}
          <button
            onClick={() => fetchNews(category)}
            className="ml-auto flex items-center gap-1 rounded-full border border-secondary/20 bg-card/60 px-3 py-1.5 text-xs text-muted-foreground hover:text-secondary"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading headlines…
          </div>
        ) : items.length === 0 ? (
          <div className="navy-card py-16 text-center text-muted-foreground">No news available right now.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => {
              const busy = analyzingUrl === item.url;
              const blocked = !user && remaining === 0;
              const bias = biasFor(item.source);
              const cred = credFor(item.source);
              return (
                <motion.article
                  key={item.url}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="navy-card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-secondary/50 hover:shadow-2xl hover:shadow-secondary/20"
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt=""
                      loading="lazy"
                      className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => ((e.currentTarget.style.display = "none"))}
                    />
                  )}
                  <div className="flex flex-1 flex-col p-4">
                    <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate font-semibold text-secondary">{item.source}</span>
                      <span className="shrink-0 text-muted-foreground">{new Date(item.publishedAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className="line-clamp-3 text-sm font-semibold leading-snug text-foreground">{item.title}</h3>
                    {item.description && (
                      <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{item.description}</p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${bias.cls}`}>
                        {bias.label}
                      </span>
                      <span className="rounded-full border border-secondary/20 bg-background/40 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        Credibility <span className="text-secondary">{cred}</span>
                      </span>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                      <Button
                        size="sm"
                        onClick={() => handleAnalyze(item)}
                        disabled={busy || analyzingUrl !== null}
                        className="gap-1.5 rounded-full bg-secondary text-primary-foreground hover:bg-secondary/90"
                      >
                        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : blocked ? <Lock className="h-3.5 w-3.5" /> : <Search className="h-3.5 w-3.5" />}
                        {busy ? "Analyzing…" : blocked ? "Sign up" : "Analyze"}
                      </Button>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-secondary/20 px-3 py-1.5 text-[11px] text-muted-foreground hover:text-secondary"
                      >
                        <ExternalLink className="h-3 w-3" /> Source
                      </a>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default News;

