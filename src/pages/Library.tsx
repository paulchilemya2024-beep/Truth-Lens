import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { AnalysisResult } from "@/types/analysis";
import { ArrowLeft, Loader2, Trash2, History as HistoryIcon, Bookmark, ChevronRight, Newspaper } from "lucide-react";
import { UserMenu } from "@/components/UserMenu";

interface Row {
  id: string;
  input_text: string;
  source_name: string | null;
  result: AnalysisResult;
  created_at: string;
}

const Library = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState<"history" | "saved">("history");
  const [history, setHistory] = useState<Row[]>([]);
  const [saved, setSaved] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) navigate("/auth", { replace: true });
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const [h, s] = await Promise.all([
        supabase.from("analyses").select("*").order("created_at", { ascending: false }).limit(50),
        supabase.from("flagged_articles").select("*").order("created_at", { ascending: false }).limit(50),
      ]);
      if (h.data) setHistory(h.data as unknown as Row[]);
      if (s.data) setSaved(s.data as unknown as Row[]);
      setLoading(false);
    })();
  }, [user]);

  const openRow = (row: Row) => {
    navigate("/results", {
      state: {
        result: row.result,
        originalText: row.input_text,
        sourceName: row.source_name ?? undefined,
        articleMeta: null,
      },
    });
  };

  const deleteRow = async (table: "analyses" | "flagged_articles", id: string) => {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      toast({ title: "Couldn't delete", description: error.message, variant: "destructive" });
      return;
    }
    if (table === "analyses") setHistory((rows) => rows.filter((r) => r.id !== id));
    else setSaved((rows) => rows.filter((r) => r.id !== id));
    toast({ title: "Removed" });
  };

  const list = tab === "history" ? history : saved;

  return (
    <div className="flex min-h-screen flex-col bg-background gradient-bg">
      <div className="h-[3px] w-full bg-gradient-to-r from-primary via-purple-500 to-primary" />
      <header className="flex items-center justify-between border-b border-white/5 px-6 py-4">
        <h1 className="text-xl font-bold tracking-tight">
          <span className="gradient-text">TruthLens</span>
        </h1>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/news")} className="gap-1.5 rounded-full border border-primary/20 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary">
            <Newspaper className="h-4 w-4" /> <span className="hidden sm:inline">News</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="gap-1.5 text-muted-foreground">
            <ArrowLeft className="h-4 w-4" /> Home
          </Button>
          <UserMenu />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <h2 className="mb-6 text-2xl font-bold text-foreground">Your Library</h2>

        <Tabs value={tab} onValueChange={(v) => setTab(v as "history" | "saved")}>
          <TabsList className="mb-4 grid w-full grid-cols-2 rounded-xl bg-muted/50 p-1">
            <TabsTrigger value="history" className="gap-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <HistoryIcon className="h-4 w-4" /> History
            </TabsTrigger>
            <TabsTrigger value="saved" className="gap-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Bookmark className="h-4 w-4" /> Saved
            </TabsTrigger>
          </TabsList>

          <TabsContent value={tab}>
            {loading ? (
              <div className="flex items-center justify-center py-16 text-muted-foreground">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading…
              </div>
            ) : list.length === 0 ? (
              <div className="glass-card flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
                <p>{tab === "history" ? "No analyses yet." : "No saved articles yet."}</p>
                <Button onClick={() => navigate("/")} className="rounded-xl bg-primary text-primary-foreground">
                  Analyze an article
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {list.map((row, i) => (
                  <motion.div
                    key={row.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="glass-card flex items-center gap-3 p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10"
                  >
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-muted/60 text-center">
                      <span className="text-base font-bold leading-none text-primary">{row.result.tcs}</span>
                      <span className="text-[9px] uppercase text-muted-foreground">TCS</span>
                    </div>
                    <button onClick={() => openRow(row)} className="min-w-0 flex-1 text-left">
                      <p className="truncate text-sm font-medium text-foreground">
                        {row.source_name || row.result.main_topic || "Untitled analysis"}
                      </p>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {row.input_text.slice(0, 120)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground/60">
                        {new Date(row.created_at).toLocaleString()} · {row.result.tcs_label}
                      </p>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteRow(tab === "history" ? "analyses" : "flagged_articles", row.id)}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Library;
