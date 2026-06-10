import { useState, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CredibilityGauge } from "@/components/CredibilityGauge";
import { ScoreBar } from "@/components/ScoreBar";
import { HighlightedText } from "@/components/HighlightedText";
import { ClaimCard } from "@/components/ClaimCard";
import { MethodologyModal } from "@/components/MethodologyModal";
import { LanguageSelector } from "@/components/LanguageSelector";
import { PauseBeforeSharing } from "@/components/PauseBeforeSharing";
import { TLDRSummary } from "@/components/TLDRSummary";
import { ShareAnalysis } from "@/components/ShareAnalysis";
import { SaveFlagButton } from "@/components/SaveFlagButton";
import { UserMenu } from "@/components/UserMenu";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { t, getScoreLabel } from "@/lib/i18n";
import type { AnalysisResult } from "@/types/analysis";
import {
  ArrowLeft, Copy, PenLine, Highlighter,
  ListChecks, FileText, Shield, AlertTriangle, HelpCircle, Newspaper
} from "lucide-react";

function getSourceInterpretation(score: number, found: boolean): string {
  if (!found) return "Source not in our database — credibility unknown.";
  if (score >= 80) return "This outlet has a very reliable track record.";
  if (score >= 65) return "This outlet has a mostly reliable track record.";
  if (score >= 45) return "Mixed factual reporting — verify claims independently.";
  return "This source has a poor track record for factual reporting.";
}

function getClaimInterpretation(score: number): string {
  if (score >= 70) return "Most claims checked out with fact-checkers.";
  if (score >= 50) return "Some claims couldn't be verified by fact-checkers.";
  return "Few or no claims could be independently verified.";
}

function getConsensusInterpretation(count: number): string {
  if (count >= 8) return `${count} independent outlets reported this story.`;
  if (count >= 5) return `${count} outlets covered this — decent coverage.`;
  if (count >= 3) return `Only ${count} sources found — limited coverage.`;
  return "Very few sources cover this — verify independently.";
}

function getBiasInterpretation(score: number): string {
  if (score <= 25) return "Language appears balanced and neutral.";
  if (score <= 50) return "Moderate framing detected — some loaded language present.";
  if (score <= 70) return "Notable bias in language framing and word choice.";
  return "Heavy bias and emotional manipulation detected.";
}

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { language } = useLanguage();
  const [tab, setTab] = useState("highlighted");

  const result = location.state?.result as AnalysisResult | undefined;
  const originalText = location.state?.originalText as string | undefined;
  const articleMeta = location.state?.articleMeta as { title: string; source: string } | null | undefined;
  const sourceName = location.state?.sourceName as string | undefined;

  const lowestScoreKey = useMemo(() => {
    if (!result) return "";
    const scores = [
      { key: "source", val: result.source_score },
      { key: "claim", val: result.claim_match_score },
      { key: "consensus", val: result.cross_consensus_score },
      { key: "bias", val: 100 - result.bias_score },
    ];
    return scores.reduce((a, b) => a.val < b.val ? a : b).key;
  }, [result]);

  if (!result || !originalText) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4">
        <AlertTriangle className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">{t(language, "noResults")}</p>
        <Button onClick={() => navigate("/")} className="rounded-xl">{t(language, "goBack")}</Button>
      </div>
    );
  }

  const copyResults = () => {
    const summary = `TruthLens Credibility Report
━━━━━━━━━━━━━━━━━━━━━━
Credibility Score: ${result.tcs}/100 (${result.tcs_label})

Source Credibility: ${result.source_score}/100 (${result.source_name || 'N/A'})
Claim Verification: ${result.claim_match_score}/100
Cross-Source Consensus: ${result.cross_consensus_score}/100 (${result.cross_source_count} sources)
Bias & Framing: ${result.bias_score}/100 (${result.bias_label})

${t(language, "claims")}:
${result.claims.map((c, i) => `${i + 1}. [${c.type}] ${c.claim}\n   ${t(language, "whatToVerify")}: ${c.what_to_verify}`).join("\n")}

${t(language, "neutralRewrite")}:
${result.neutral_rewrite}`;

    navigator.clipboard.writeText(summary);
    toast({ title: t(language, "resultsCopied") });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background gradient-bg">
      {/* Top accent bar */}
      <div className="h-[3px] w-full bg-gradient-to-r from-primary via-purple-500 to-primary" />

      {/* Header */}
      <header className="flex items-center justify-between border-b border-white/5 px-6 py-4">
        <h1 className="text-xl font-bold tracking-tight">
          <span className="gradient-text">TruthLens</span>
        </h1>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/news")} className="gap-1.5 rounded-full border border-primary/20 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary">
            <Newspaper className="h-4 w-4" /> <span className="hidden sm:inline">News</span>
          </Button>
          <LanguageSelector />
          <MethodologyModal
            trigger={
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:text-primary">
                <HelpCircle className="h-4 w-4" />
              </Button>
            }
          />
          <UserMenu />
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        {/* Article meta */}
        {articleMeta && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 glass-card flex items-center gap-3 px-4 py-3 text-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{articleMeta.title}</p>
              <p className="text-xs text-muted-foreground">{articleMeta.source}</p>
            </div>
          </motion.div>
        )}

        {/* Hero gauge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8 flex flex-col items-center gap-2"
        >
          <CredibilityGauge score={result.tcs} label={result.tcs_label} verdict={result.verdict} />
          <p className="text-xs text-muted-foreground">TruthLens Credibility Score</p>
        </motion.div>

        {/* Score bars */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ScoreBar
            icon="🏛"
            label={t(language, "sourceCredibility")}
            score={result.source_score}
            source={result.source_found ? `MBFC: ${result.source_rating}` : t(language, "sourceNotFound")}
            delay={0.1}
            interpretation={getSourceInterpretation(result.source_score, result.source_found)}
            isLowest={lowestScoreKey === "source"}
          />
          <ScoreBar
            icon="✅"
            label={t(language, "claimVerification")}
            score={result.claim_match_score}
            source="Google Fact Check"
            delay={0.4}
            interpretation={getClaimInterpretation(result.claim_match_score)}
            isLowest={lowestScoreKey === "claim"}
          />
          <ScoreBar
            icon="📡"
            label={t(language, "crossSourceConsensus")}
            score={result.cross_consensus_score}
            source={`${result.cross_source_count} ${t(language, "sourcesFound")}`}
            delay={0.7}
            interpretation={getConsensusInterpretation(result.cross_source_count)}
            isLowest={lowestScoreKey === "consensus"}
          />
          <ScoreBar
            icon="🧠"
            label={t(language, "biasFraming")}
            score={result.bias_score}
            source="Anthropic Claude"
            delay={1.0}
            inverted
            interpretation={getBiasInterpretation(result.bias_score)}
            isLowest={lowestScoreKey === "bias"}
          />
        </div>

        {/* TL;DR Summary */}
        <div className="mb-8">
          <TLDRSummary result={result} />
        </div>

        {/* Tabs */}
        <Tabs value={tab} onValueChange={setTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4 rounded-xl bg-muted/50 p-1">
            <TabsTrigger value="highlighted" className="gap-1.5 rounded-lg text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground sm:text-sm">
              <Highlighter className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{t(language, "highlighted")}</span>
            </TabsTrigger>
            <TabsTrigger value="claims" className="gap-1.5 rounded-lg text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground sm:text-sm">
              <ListChecks className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{t(language, "claims")}</span>
            </TabsTrigger>
            <TabsTrigger value="rewrite" className="gap-1.5 rounded-lg text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground sm:text-sm">
              <PenLine className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{t(language, "neutralRewrite")}</span>
            </TabsTrigger>
            <TabsTrigger value="transparency" className="gap-1.5 rounded-lg text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground sm:text-sm">
              <Shield className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{t(language, "transparency")}</span>
            </TabsTrigger>
          </TabsList>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <TabsContent value="highlighted" forceMount className={tab !== "highlighted" ? "hidden" : ""}>
                <div className="glass-card p-5">
                  <div className="mb-3 flex flex-wrap gap-3 text-xs">
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-3 w-3 rounded-sm bg-destructive/30" /> {t(language, "emotionallyLoaded")}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-3 w-3 rounded-sm bg-score-moderate/30" /> {t(language, "speculative")}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-3 w-3 rounded-sm bg-score-good/20" /> {t(language, "factualNeutral")}
                    </span>
                  </div>
                  <HighlightedText text={originalText} analysis={result} />
                </div>
              </TabsContent>

              <TabsContent value="claims" forceMount className={tab !== "claims" ? "hidden" : ""}>
                <div className="space-y-3">
                  {result.claims.map((claim, i) => (
                    <ClaimCard key={i} claim={claim} index={i} />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="rewrite" forceMount className={tab !== "rewrite" ? "hidden" : ""}>
                <div className="glass-card p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <FileText className="h-4 w-4 text-primary" /> {t(language, "neutralRewrite")}
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(result.neutral_rewrite);
                        toast({ title: "Copied!" });
                      }}
                      className="gap-1.5 text-xs text-muted-foreground"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </Button>
                  </div>
                  <p className="whitespace-pre-wrap leading-7 text-card-foreground">{result.neutral_rewrite}</p>
                </div>
              </TabsContent>

              <TabsContent value="transparency" forceMount className={tab !== "transparency" ? "hidden" : ""}>
                <div className="space-y-4">
                  <div className="glass-card p-5">
                    <h3 className="mb-3 text-sm font-semibold text-foreground">
                      {t(language, "topTriggers")}
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {result.transparency.top_triggers.map((tr, i) => (
                        <span
                          key={i}
                          className="rounded-lg border border-white/10 bg-muted/50 px-3 py-1 text-xs font-medium text-foreground"
                        >
                          "{tr}"
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="glass-card p-5">
                    <h3 className="mb-3 text-sm font-semibold text-foreground">
                      {t(language, "reasoning")}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {result.transparency.reasoning}
                    </p>
                  </div>
                </div>
              </TabsContent>
            </motion.div>
          </AnimatePresence>
        </Tabs>

        {/* Pause Before Sharing */}
        <PauseBeforeSharing
          overallRiskScore={100 - result.tcs}
          onReviewClaims={() => setTab("claims")}
        />

        {/* Share Analysis */}
        <ShareAnalysis result={result} sourceName={sourceName || articleMeta?.source} />

        {/* Actions */}
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={() => navigate("/")} className="gap-2 rounded-xl bg-primary text-primary-foreground">
            <ArrowLeft className="h-4 w-4" /> {t(language, "analyzeNewText")}
          </Button>
          <SaveFlagButton result={result} originalText={originalText} sourceName={sourceName || articleMeta?.source} />
          <Button onClick={copyResults} variant="ghost" className="gap-2 rounded-xl text-muted-foreground hover:text-foreground">
            <Copy className="h-4 w-4" /> {t(language, "copyFullReport")}
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Results;
