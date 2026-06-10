import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { HelpCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/i18n";

interface MethodologyModalProps {
  trigger?: React.ReactNode;
}

export function MethodologyModal({ trigger }: MethodologyModalProps) {
  const { language } = useLanguage();

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-primary">
            <HelpCircle className="h-4 w-4" /> {t(language, "methodology")}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[80vh] overflow-y-auto rounded-2xl border-white/10 bg-card sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">{t(language, "howItWorks")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-5 text-sm leading-relaxed text-muted-foreground">
          {/* Formula explanation */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
            <p className="mb-2 font-semibold text-foreground">{t(language, "formulaTitle")}</p>
            <code className="block rounded-lg bg-muted/50 p-3 text-xs text-foreground">
              TCS = (0.35 × Source) + (0.25 × Claims) + (0.25 × Consensus) + (0.15 × (100 - Bias))
            </code>
          </div>

          <div>
            <h3 className="mb-1 font-semibold text-foreground">🏛 {t(language, "sourceCredibilityTitle")}</h3>
            <p>{t(language, "sourceCredibilityDesc")}</p>
          </div>
          <div>
            <h3 className="mb-1 font-semibold text-foreground">✅ {t(language, "claimVerificationTitle")}</h3>
            <p>{t(language, "claimVerificationDesc")}</p>
          </div>
          <div>
            <h3 className="mb-1 font-semibold text-foreground">📰 {t(language, "crossConsensusTitle")}</h3>
            <p>{t(language, "crossConsensusDesc")}</p>
          </div>
          <div>
            <h3 className="mb-1 font-semibold text-foreground">⚖️ {t(language, "biasFramingTitle")}</h3>
            <p>{t(language, "biasFramingDesc")}</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-muted/30 p-3 text-xs">
            <strong className="text-foreground">Important:</strong> {t(language, "importantNote")}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
