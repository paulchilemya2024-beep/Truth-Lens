import { motion } from "framer-motion";

interface CredibilityGaugeProps {
  score: number;
  label: string;
  verdict?: string;
}

function getGaugeColor(score: number) {
  if (score <= 40) return { stroke: "hsl(0 84% 60%)", glow: "0 0 24px 4px hsla(0,84%,60%,0.35)" };
  if (score <= 65) return { stroke: "hsl(38 92% 50%)", glow: "0 0 24px 4px hsla(38,92%,50%,0.30)" };
  return { stroke: "hsl(160 84% 39%)", glow: "0 0 24px 4px hsla(160,84%,39%,0.30)" };
}

export function CredibilityGauge({ score, label, verdict }: CredibilityGaugeProps) {
  const radius = 78;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const { stroke, glow } = getGaugeColor(score);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative h-52 w-52" style={{ filter: `drop-shadow(${glow})` }}>
        <svg className="h-52 w-52 -rotate-90" viewBox="0 0 200 200">
          <circle
            cx="100" cy="100" r={radius}
            fill="none" strokeWidth={strokeWidth}
            className="stroke-muted"
          />
          <motion.circle
            cx="100" cy="100" r={radius}
            fill="none" strokeWidth={strokeWidth}
            strokeLinecap="round"
            stroke={stroke}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-5xl font-black tabular-nums text-foreground"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            {score}
          </motion.span>
          <span className="text-xs font-medium text-muted-foreground">/ 100</span>
        </div>
      </div>
      <motion.span
        className="text-sm font-bold uppercase tracking-widest"
        style={{ color: stroke }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        {label}
      </motion.span>
      {verdict && (
        <motion.p
          className="max-w-md text-center text-xs leading-relaxed text-muted-foreground"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
        >
          {verdict}
        </motion.p>
      )}
    </div>
  );
}
