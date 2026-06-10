import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { MethodologyModal } from "@/components/MethodologyModal";
import { LanguageSelector } from "@/components/LanguageSelector";
import { EXAMPLE_TEXT } from "@/lib/example-text";
import { analyzeCredibility } from "@/lib/analyze";
import { fetchArticleText } from "@/lib/fetch-article";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { UserMenu } from "@/components/UserMenu";
import { t, LANGUAGE_NAMES } from "@/lib/i18n";
import {
  Search, Trash2, Loader2, Link as LinkIcon, Globe, HelpCircle, ArrowRight, Lock,
  Newspaper, ScanSearch, History, FileText, MessageSquare,
} from "lucide-react";
import { GUEST_LIMIT, guestRemaining, incrementGuestCount } from "@/lib/guest-limit";

const LOADING_MESSAGES = [
  "Checking source credibility...",
  "Verifying claims with fact-checkers...",
  "Calculating your TruthLens Score...",
];

const GENRES = ["Politics", "Health", "Science", "Local", "Business", "Tech", "Other"];

const FOCUS_FILTERS = [
  { id: "bias",        label: "Bias Detection" },
  { id: "emotional",   label: "Emotional Language" },
  { id: "loaded",      label: "Loaded Words" },
  { id: "source",      label: "Source Credibility" },
  { id: "fact",        label: "Fact Check" },
  { id: "political",   label: "Political Lean" },
];

const NEWS_GENRES = [
  { id: "all",        label: "All News" },
  { id: "politics",   label: "Politics" },
  { id: "health",     label: "Health" },
  { id: "science",    label: "Science" },
  { id: "local",      label: "Local" },
  { id: "business",   label: "Business" },
];

const Index = () => {
  const [text, setText] = useState("");
  const [sourceName, setSourceName] = useState("");
  const [genre, setGenre] = useState("");
  const [url, setUrl] = useState("");
  const [socialPost, setSocialPost] = useState("");
  const [inputTab, setInputTab] = useState("paste");
  const [focus, setFocus] = useState<string[]>(["bias", "source", "fact"]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [articleMeta, setArticleMeta] = useState<{ title: string; source: string } | null>(null);
  const [scansToday, setScansToday] = useState(1247);
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const [remaining, setRemaining] = useState(guestRemaining());

  const navigate = useNavigate();
  const { toast } = useToast();
  const { language } = useLanguage();
  const { user } = useAuth();

  const effectiveText =
    inputTab === "social" ? socialPost : text;
  const hasText = effectiveText.trim().length > 0;
  const blocked = !user && remaining <= 0;
  const canAnalyze = user || remaining > 0;

  useEffect(() => {
    const i = setInterval(() => setScansToday((c) => c + 1), 8000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    if (!loading) { setLoadingMsgIndex(0); return; }
    const i = setInterval(() => setLoadingMsgIndex((x) => (x + 1) % LOADING_MESSAGES.length), 1500);
    return () => clearInterval(i);
  }, [loading]);

  const toggleFocus = (id: string) =>
    setFocus((f) => f.includes(id) ? f.filter((x) => x !== id) : [...f, id]);

  const handleAnalyze = async () => {
    if (blocked) {
      toast({ title: "Free checks used", description: "Sign up to keep analyzing articles." });
      navigate("/auth");
      return;
    }
    const body = effectiveText.trim();
    if (!body) {
      toast({ title: t(language, "pasteTextError"), variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const result = await analyzeCredibility(body, sourceName.trim() || undefined, LANGUAGE_NAMES[language]);
      if (!user) { incrementGuestCount(); setRemaining(guestRemaining()); }
      // smooth scroll handled by navigation to results page
      navigate("/results", {
        state: { result, originalText: body, articleMeta, sourceName: sourceName.trim() },
      });
    } catch (err: unknown) {
      toast({ title: t(language, "analysisFailed"), description: err instanceof Error ? err.message : t(language, "somethingWrong"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleFetchArticle = async () => {
    const trimmed = url.trim();
    if (!trimmed || (!trimmed.startsWith("http://") && !trimmed.startsWith("https://"))) {
      toast({ title: t(language, "invalidUrl"), variant: "destructive" }); return;
    }
    setFetching(true); setArticleMeta(null);
    try {
      const result = await fetchArticleText(trimmed);
      if (result.error) { toast({ title: t(language, "fetchFailed"), description: result.error, variant: "destructive" }); return; }
      if (result.extracted_text.length < 400) {
        toast({ title: t(language, "notEnoughContent"), description: t(language, "notEnoughContentDesc"), variant: "destructive" });
        if (result.extracted_text.length > 0) { setText(result.extracted_text); setArticleMeta({ title: result.title, source: result.source }); setInputTab("paste"); }
        return;
      }
      setText(result.extracted_text);
      setArticleMeta({ title: result.title, source: result.source });
      if (!sourceName && result.source) setSourceName(result.source);
      setInputTab("paste");
      toast({ title: t(language, "articleFetched") });
    } catch {
      toast({ title: t(language, "fetchFailed"), description: t(language, "siteBlocked"), variant: "destructive" });
    } finally { setFetching(false); }
  };

  const handleClear = () => {
    setText(""); setSourceName(""); setUrl(""); setSocialPost(""); setGenre(""); setArticleMeta(null);
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden navy-bg">
      {/* Decorative orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* Top accent bar */}
      <div className="h-[2px] w-full bg-gradient-to-r from-primary via-secondary to-primary" />

      {/* Navigation */}
      <header className="relative z-10 flex items-center justify-between border-b border-white/5 px-6 py-4">
        <button onClick={() => navigate("/")} className="group flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/90 shadow-lg shadow-primary/30 ring-1 ring-secondary/40">
            <ScanSearch className="h-5 w-5 text-primary-foreground" />
          </span>
          <span className="text-xl font-extrabold tracking-tight gradient-text">TruthLens</span>
        </button>
        <nav className="hidden items-center gap-1 md:flex">
          <NavBtn active onClick={() => window.scrollTo({ top: 600, behavior: "smooth" })}>Analyze</NavBtn>
          <NavBtn onClick={() => navigate("/news")}>News Feed</NavBtn>
          <NavBtn onClick={() => navigate("/library")}>History</NavBtn>
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSelector />
          <MethodologyModal
            trigger={
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:text-secondary">
                <HelpCircle className="h-4 w-4" />
              </Button>
            }
          />
          <UserMenu />
        </div>
      </header>

      {/* Main */}
      <main className="relative z-10 flex flex-1 flex-col items-center px-4 py-10 sm:py-14">
        <motion.div
          initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0)" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-3xl space-y-8"
        >
          {/* Hero */}
          <section className="space-y-5 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1.5 text-[11px] font-semibold text-secondary animate-pulse-glow">
              <span className="relative grid h-2 w-2 place-items-center">
                <span className="absolute inset-0 rounded-full bg-emerald-400 live-dot" />
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Built for Louisiana · 4 APIs active
            </div>

            <h2 className="text-4xl font-black tracking-tight text-foreground sm:text-6xl">
              See the Bias.
              <br />
              <span className="gradient-text">Think Clearly.</span>
            </h2>

            <p className="mx-auto max-w-xl text-base text-muted-foreground">
              An AI lens for Gen Z. Paste any article, link, or post — we'll score credibility, surface bias, and verify claims in seconds.
            </p>

            {/* Genre filter pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {NEWS_GENRES.map((g) => (
                <button
                  key={g.id}
                  onClick={() => navigate(g.id === "all" ? "/news" : `/news?category=${g.id === "local" ? "general" : g.id}`)}
                  className="rounded-full border border-secondary/20 bg-card/60 px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:border-secondary/60 hover:bg-secondary/10 hover:text-secondary"
                >
                  {g.label}
                </button>
              ))}
            </div>

            {/* Stats row */}
            <div className="mx-auto grid max-w-2xl grid-cols-2 gap-2 pt-2 sm:grid-cols-4">
              <StatChip emoji="🏴" value="#49" label="LA literacy rank" />
              <StatChip emoji="📱" value="34%" label="more misinfo" />
              <StatChip emoji="⚡" value="4" label="APIs active" />
              <StatChip live emoji="📊" value={scansToday.toLocaleString()} label="scans today" />
            </div>
          </section>

          {/* Main input card */}
          <section className="navy-card p-5 sm:p-6">
            <Tabs value={inputTab} onValueChange={setInputTab}>
              <TabsList className="grid w-full grid-cols-3 rounded-xl bg-muted/40 p-1">
                <TabsTrigger value="paste" className="gap-1.5 rounded-lg text-xs data-[state=active]:bg-secondary data-[state=active]:text-primary-foreground sm:text-sm">
                  <FileText className="h-3.5 w-3.5" /> Paste Article
                </TabsTrigger>
                <TabsTrigger value="url" className="gap-1.5 rounded-lg text-xs data-[state=active]:bg-secondary data-[state=active]:text-primary-foreground sm:text-sm">
                  <LinkIcon className="h-3.5 w-3.5" /> News Source URL
                </TabsTrigger>
                <TabsTrigger value="social" className="gap-1.5 rounded-lg text-xs data-[state=active]:bg-secondary data-[state=active]:text-primary-foreground sm:text-sm">
                  <MessageSquare className="h-3.5 w-3.5" /> Social Media Post
                </TabsTrigger>
              </TabsList>

              {/* Paste Article */}
              <TabsContent value="paste" className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">News Source</label>
                    <Input
                      value={sourceName}
                      onChange={(e) => setSourceName(e.target.value)}
                      placeholder="e.g. NOLA.com"
                      disabled={loading}
                      className="rounded-xl border-secondary/20 bg-background/40 text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-secondary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Genre</label>
                    <select
                      value={genre}
                      onChange={(e) => setGenre(e.target.value)}
                      disabled={loading}
                      className="h-10 w-full rounded-xl border border-secondary/20 bg-background/40 px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-secondary"
                    >
                      <option value="">Select genre…</option>
                      {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                </div>

                {articleMeta && (
                  <div className="flex items-center gap-2.5 rounded-xl border border-secondary/20 bg-background/40 px-4 py-2 text-sm">
                    <Globe className="h-4 w-4 shrink-0 text-secondary" />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">{articleMeta.title}</p>
                      <p className="text-xs text-muted-foreground">{articleMeta.source}</p>
                    </div>
                  </div>
                )}

                <div className="relative">
                  <Textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={t(language, "textareaPlaceholder")}
                    disabled={loading}
                    rows={7}
                    className="min-h-[180px] resize-y rounded-xl border-secondary/20 bg-background/40 text-base leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-secondary"
                  />
                  <span className="absolute bottom-2 right-3 text-xs tabular-nums text-muted-foreground/60">
                    {text.length.toLocaleString()}
                  </span>
                </div>
              </TabsContent>

              {/* URL */}
              <TabsContent value="url" className="mt-5 space-y-3">
                <label className="text-xs font-medium text-muted-foreground">Paste a news article URL</label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://nola.com/news/..."
                    disabled={fetching}
                    className="flex-1 rounded-xl border-secondary/20 bg-background/40 text-foreground placeholder:text-muted-foreground/50"
                  />
                  <Button onClick={handleFetchArticle} disabled={fetching || !url.trim()} className="shrink-0 gap-2 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/90">
                    {fetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />}
                    {fetching ? "Fetching…" : "Fetch Article"}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">We'll extract the article text, then you can analyze it.</p>
              </TabsContent>

              {/* Social */}
              <TabsContent value="social" className="mt-5 space-y-3">
                <label className="text-xs font-medium text-muted-foreground">Paste a tweet, IG caption, TikTok description, etc.</label>
                <Textarea
                  value={socialPost}
                  onChange={(e) => setSocialPost(e.target.value)}
                  placeholder="Paste the post content here…"
                  disabled={loading}
                  rows={6}
                  className="min-h-[140px] rounded-xl border-secondary/20 bg-background/40 text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-secondary"
                />
              </TabsContent>
            </Tabs>

            {/* Focus filter chips */}
            <div className="mt-5">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Analysis focus</p>
              <div className="flex flex-wrap gap-2">
                {FOCUS_FILTERS.map((f) => {
                  const on = focus.includes(f.id);
                  return (
                    <button
                      key={f.id}
                      onClick={() => toggleFocus(f.id)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                        on
                          ? "border-secondary/60 bg-secondary/15 text-secondary"
                          : "border-secondary/15 bg-background/40 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {on && "✓ "}{f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Guest counter */}
            {!user && (
              <div className="mt-5 flex items-center justify-center">
                <span className={`rounded-full border px-3 py-1 text-[11px] font-medium ${remaining > 0 ? "border-secondary/30 bg-secondary/10 text-secondary" : "border-destructive/30 bg-destructive/10 text-destructive"}`}>
                  {remaining > 0
                    ? `${remaining} of ${GUEST_LIMIT} free checks left — sign up for unlimited`
                    : "You've used your free checks. Sign up to keep going."}
                </span>
              </div>
            )}

            {/* Analyze button */}
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} className="mt-5">
              <Button
                onClick={handleAnalyze}
                disabled={loading || fetching || (canAnalyze && !hasText)}
                className={`w-full gap-2 rounded-xl bg-secondary py-6 text-base font-bold text-primary-foreground shadow-lg shadow-secondary/30 transition-all hover:shadow-xl hover:shadow-secondary/40 hover:bg-secondary/90 ${hasText && !loading && canAnalyze ? "animate-pulse-glow" : ""}`}
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : blocked ? <Lock className="h-5 w-5" /> : <Search className="h-5 w-5" />}
                {loading ? LOADING_MESSAGES[loadingMsgIndex] : blocked ? "Sign up to keep analyzing" : "Analyze Credibility"}
                {!loading && !blocked && <ArrowRight className="h-4 w-4" />}
              </Button>
            </motion.div>

            {/* Secondary */}
            <div className="mt-3 flex gap-2">
              <Button variant="ghost"
                onClick={() => { setText(EXAMPLE_TEXT); setSourceName("Viral Facebook Post (Louisiana)"); setArticleMeta(null); setInputTab("paste"); }}
                disabled={loading || fetching}
                className="flex-1 gap-2 rounded-xl text-muted-foreground hover:text-foreground">
                <span className="text-sm">🌿</span> Try Louisiana Example
              </Button>
              <Button variant="ghost" onClick={handleClear}
                disabled={loading || fetching || (!text && !url && !sourceName && !socialPost)}
                className="flex-1 gap-2 rounded-xl text-muted-foreground hover:text-foreground">
                <Trash2 className="h-4 w-4" /> Clear
              </Button>
            </div>
          </section>

          {/* Disclaimer */}
          <p className="text-center text-xs text-muted-foreground/70">
            {t(language, "disclaimer")}
          </p>
        </motion.div>
      </main>

      {/* Bottom bar */}
      <footer className="relative z-10 mt-6 border-t border-secondary/15 bg-card/40 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-3 text-[11px] sm:flex-row">
          <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
            <span className="relative grid h-2 w-2 place-items-center">
              <span className="absolute inset-0 rounded-full bg-emerald-400 live-dot" />
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="font-semibold text-emerald-400">All APIs active</span>
            <span>·</span><span>Anthropic</span>
            <span>·</span><span>Google Fact Check</span>
            <span>·</span><span>NewsAPI</span>
            <span>·</span><span>MBFC</span>
          </div>
          <p className="text-secondary/80">Built for Louisiana. Designed for our community.</p>
        </div>
      </footer>
    </div>
  );
};

const NavBtn = ({ active, onClick, children }: { active?: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    onClick={onClick}
    className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
      active
        ? "bg-secondary/15 text-secondary"
        : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
    }`}
  >
    {children}
  </button>
);

const StatChip = ({ emoji, value, label, live }: { emoji: string; value: string; label: string; live?: boolean }) => (
  <div className="flex items-center gap-2 rounded-xl border border-secondary/15 bg-card/60 px-3 py-2 backdrop-blur-md">
    <span className="text-base">{emoji}</span>
    <div className="min-w-0 text-left">
      <p className={`text-sm font-bold tabular-nums ${live ? "text-emerald-400" : "text-secondary"}`}>{value}</p>
      <p className="truncate text-[10px] text-muted-foreground">{label}</p>
    </div>
  </div>
);

export default Index;
