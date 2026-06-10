import { motion } from "framer-motion";
import { AlertTriangle, AlertCircle, CheckCircle, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/i18n";

interface PauseBeforeSharingProps {
  overallRiskScore: number;
  onReviewClaims: () => void;
}

export function PauseBeforeSharing({ overallRiskScore, onReviewClaims }: PauseBeforeSharingProps) {
  const { language } = useLanguage();

  let icon: React.ReactNode;
  let borderClass: string;
  let iconColorClass: string;
  let message: string;

  if (overallRiskScore >= 70) {
    icon = <AlertTriangle className="h-6 w-6 shrink-0" />;
    borderClass = "border-score-poor/40 bg-score-poor/5";
    iconColorClass = "text-score-poor";
    message = t(language, "pauseHigh");
  } else if (overallRiskScore >= 40) {
    icon = <AlertCircle className="h-6 w-6 shrink-0" />;
    borderClass = "border-score-moderate/40 bg-score-moderate/5";
    iconColorClass = "text-score-moderate";
    message = t(language, "pauseMedium");
  } else {
    icon = <CheckCircle className="h-6 w-6 shrink-0" />;
    borderClass = "border-score-good/40 bg-score-good/5";
    iconColorClass = "text-score-good";
    message = t(language, "pauseLow");
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className={`mt-8 rounded-2xl border-2 ${borderClass} p-5`}
    >
      <h3 className="mb-3 text-sm font-semibold text-foreground">
        {t(language, "pauseBeforeSharing")}
      </h3>
      <div className="flex items-start gap-4 mt-2">
        <div className={iconColorClass}>{icon}</div>
        <div className="flex-1 space-y-3">
          <p className="text-sm leading-relaxed text-card-foreground">{message}</p>
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 rounded-xl text-muted-foreground hover:text-foreground"
            onClick={onReviewClaims}
          >
            <ListChecks className="h-3.5 w-3.5" />
            {t(language, "reviewKeyClaims")}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
