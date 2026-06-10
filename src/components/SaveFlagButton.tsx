import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { AnalysisResult } from "@/types/analysis";
import type { Json } from "@/integrations/supabase/types";

interface Props {
  result: AnalysisResult;
  originalText: string;
  sourceName?: string;
}

export const SaveFlagButton = ({ result, originalText, sourceName }: Props) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSave = async () => {
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to save articles." });
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("flagged_articles").insert({
      user_id: user.id,
      input_text: originalText,
      source_name: sourceName ?? null,
      result: result as unknown as Json,
    });
    setBusy(false);
    if (error) {
      toast({ title: "Couldn't save", description: error.message, variant: "destructive" });
      return;
    }
    setSaved(true);
    toast({ title: "Saved to your library" });
  };

  return (
    <Button
      onClick={handleSave}
      disabled={busy || saved}
      variant="ghost"
      className="gap-2 rounded-xl text-muted-foreground hover:text-primary"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <BookmarkCheck className="h-4 w-4 text-primary" /> : <Bookmark className="h-4 w-4" />}
      {saved ? "Saved" : "Save / Flag"}
    </Button>
  );
};
