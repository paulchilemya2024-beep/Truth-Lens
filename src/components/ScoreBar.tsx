import { motion } from "framer-motion";

interface ScoreBarProps {
  icon: string;
  label: string;
  score: number;
  source?: string;
  delay?: number;
  inverted?: boolean;
  interpretation?: string;
  isLowest?: boolean;
}

function getBarColor(score: number) {
  if (score >= 66) return "bg-score-good";
  if (score >= 41) return "bg-score-moderate";
  return "bg-score-poor";
}

function getTextColor(score: number) {
  if (score >= 66) return "text-score-good";
  if (score >= 41) return "text-score-moderate";
  return "text-score-poor";
}

export function ScoreBar({ icon, label, score, source, delay = 0, inverted, interpretation, isLowest }: ScoreBarProps) {
  const displayScore = inverted ? 100 - score : score;

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={`glass-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10 ${isLowest ? 'ring-1 ring-destructive/40 animate-pulse-border' : ''}`}
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <span className="text-sm font-semibold text-foreground">{label}</span>
        </div>
        <span className={`text-lg font-bold tabular-nums ${getTextColor(displayScore)}`}>
          {displayScore}<span className="text-xs text-muted-foreground">/100</span>
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          className={`h-full rounded-full ${getBarColor(displayScore)}`}
          initial={{ width: 0 }}
          animate={{ width: `${displayScore}%` }}
          transition={{ delay: delay + 0.2, duration: 1, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      {interpretation && (
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{interpretation}</p>
      )}
      {source && (
        <span className="mt-1.5 inline-block rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          {source}
        </span>
      )}
    </motion.div>
  );
}
