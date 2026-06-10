import { motion } from "framer-motion";

interface ScoreCardProps {
  title: string;
  score: number;
  label: string;
}

function getScoreColor(score: number) {
  if (score <= 33) return "text-score-low";
  if (score <= 66) return "text-score-medium";
  return "text-score-high";
}

function getScoreBarColor(score: number) {
  if (score <= 33) return "bg-score-low";
  if (score <= 66) return "bg-score-medium";
  return "bg-score-high";
}

function getScoreRing(score: number) {
  if (score <= 33) return "stroke-score-low";
  if (score <= 66) return "stroke-score-medium";
  return "stroke-score-high";
}

export function ScoreCard({ title, score, label }: ScoreCardProps) {
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (score / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-5 shadow-premium"
    >
      <span className="text-sm font-semibold tracking-display text-muted-foreground gold-underline">{title}</span>
      <div className="relative h-24 w-24">
        <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r="40" fill="none" strokeWidth="5" className="stroke-border" />
          <motion.circle
            cx="48" cy="48" r="40" fill="none" strokeWidth="5"
            strokeLinecap="round"
            className={getScoreRing(score)}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-2xl font-bold font-display ${getScoreColor(score)}`}>{score}</span>
        </div>
      </div>
      {/* Progress bar accent */}
      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${getScoreBarColor(score)}`}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
        />
      </div>
      <span className={`text-sm font-semibold ${getScoreColor(score)}`}>{label}</span>
    </motion.div>
  );
}
