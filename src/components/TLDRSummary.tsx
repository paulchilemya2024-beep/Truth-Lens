import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Sparkles } from "lucide-react";
import type { AnalysisResult } from "@/types/analysis";

interface TLDRSummaryProps {
  result: AnalysisResult;
}

const sentimentColors: Record<string, string> = {
  Neutral: "bg-muted text-muted-foreground",
  Positive: "bg-score-good/15 text-score-good",
  Negative: "bg-score-poor/15 text-score-poor",
  Alarmist: "bg-destructive/20 text-destructive",
};

export function TLDRSummary({ result }: TLDRSummaryProps) {
  if (!result.summary_bullets || result.summary_bullets.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="glass-card overflow-hidden border-l-4 border-l-primary transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10"
    >
      <div className="p-5">
        <div className="mb-3 flex items-center gap-2">
          <Badge className="gap-1 bg-primary/20 text-primary border-0 text-xs font-bold">
            <Sparkles className="h-3 w-3" /> TL;DR
          </Badge>
        </div>

        <ul className="mb-4 space-y-2">
          {result.summary_bullets.map((bullet, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className="flex items-start gap-2 text-sm text-card-foreground"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
              {bullet}
            </motion.li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-2 text-xs">
          {result.main_topic && (
            <span className="rounded-lg border border-white/10 bg-muted/50 px-2.5 py-1 font-medium text-foreground">
              📌 Main Topic: {result.main_topic}
            </span>
          )}
          {result.sentiment && (
            <span className={`rounded-lg px-2.5 py-1 font-medium ${sentimentColors[result.sentiment] || sentimentColors.Neutral}`}>
              🎭 Sentiment: {result.sentiment}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
