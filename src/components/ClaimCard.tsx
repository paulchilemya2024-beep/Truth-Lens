import { motion } from "framer-motion";
import type { Claim } from "@/types/analysis";
import { CheckCircle, HelpCircle, MessageCircle, AlertTriangle, ExternalLink } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/i18n";

interface ClaimCardProps {
  claim: Claim;
  index: number;
}

const typeIcons = {
  Verifiable: CheckCircle,
  Opinion: MessageCircle,
  Speculative: AlertTriangle,
};

const typeColors = {
  Verifiable: "text-score-good",
  Opinion: "text-primary",
  Speculative: "text-score-moderate",
};

const consensusColors: Record<string, string> = {
  High: "bg-score-good/15 text-score-good",
  Medium: "bg-score-moderate/15 text-score-moderate",
  Low: "bg-score-poor/15 text-score-poor",
  Unknown: "bg-muted text-muted-foreground",
};

const typeTranslationKeys = {
  Verifiable: "verifiable",
  Opinion: "opinion",
  Speculative: "speculativeType",
} as const;

const consensusTranslationKeys: Record<string, "high" | "medium" | "low" | "unknown"> = {
  High: "high",
  Medium: "medium",
  Low: "low",
  Unknown: "unknown",
};

export function ClaimCard({ claim, index }: ClaimCardProps) {
  const Icon = typeIcons[claim.type];
  const { language } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
      className="glass-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10"
    >
      <div className="mb-2 flex items-start gap-3">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${typeColors[claim.type]}`} />
        <p className="text-sm font-medium text-card-foreground">{claim.claim}</p>
      </div>
      <div className="ml-7 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-lg border border-white/10 bg-muted/50 px-2.5 py-0.5 font-medium text-foreground">
          {t(language, typeTranslationKeys[claim.type])}
        </span>
        <span className={`rounded-lg px-2.5 py-0.5 font-medium ${consensusColors[claim.consensus_alignment]}`}>
          {t(language, "consensus")}: {t(language, consensusTranslationKeys[claim.consensus_alignment] || "unknown")}
        </span>
        {/* Fact check badge */}
        {claim.fact_check ? (
          <span className="rounded-lg bg-score-good/15 px-2.5 py-0.5 font-medium text-score-good">
            Verified by Google Fact Check ✓
          </span>
        ) : (
          <span className="rounded-lg bg-muted px-2.5 py-0.5 font-medium text-muted-foreground">
            No fact-check found
          </span>
        )}
      </div>

      {/* Fact check result detail */}
      {claim.fact_check && (
        <div className="ml-7 mt-2 rounded-lg border border-white/5 bg-muted/30 p-2.5 text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <CheckCircle className="h-3 w-3 text-score-good" />
            <span className="font-medium">{claim.fact_check.publisher}</span>
            <span>— {claim.fact_check.rating}</span>
            {claim.fact_check.url && (
              <a href={claim.fact_check.url} target="_blank" rel="noopener noreferrer" className="ml-auto text-primary hover:underline">
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      )}

      <div className="ml-7 mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
        <HelpCircle className="mt-0.5 h-3 w-3 shrink-0" />
        <span>{claim.what_to_verify}</span>
      </div>
    </motion.div>
  );
}
