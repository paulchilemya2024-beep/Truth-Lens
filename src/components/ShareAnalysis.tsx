import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Share2, Download, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { AnalysisResult } from "@/types/analysis";

interface ShareAnalysisProps {
  result: AnalysisResult;
  sourceName?: string;
}

export function ShareAnalysis({ result, sourceName }: ShareAnalysisProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [generating, setGenerating] = useState(false);
  const { toast } = useToast();

  const gaugeColor = result.tcs <= 40 ? "#EF4444" : result.tcs <= 65 ? "#F59E0B" : "#10B981";

  const handleShare = async () => {
    setGenerating(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      if (!cardRef.current) return;
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: "#0A0E1A",
        scale: 2,
      });
      const link = document.createElement("a");
      link.download = `truthlens-score-${result.tcs}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      toast({ title: "Share card downloaded!" });
    } catch {
      toast({ title: "Failed to generate share card", variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="mt-8 space-y-4">
      <Button
        onClick={handleShare}
        disabled={generating}
        className="w-full gap-2 rounded-xl bg-primary py-5 text-base font-bold text-primary-foreground shadow-lg shadow-primary/25"
      >
        {generating ? <Loader2 className="h-5 w-5 animate-spin" /> : <Share2 className="h-5 w-5" />}
        {generating ? "Generating..." : "Share Analysis"}
        {!generating && <Download className="h-4 w-4" />}
      </Button>

      {/* Hidden share card for html2canvas */}
      <div className="overflow-hidden" style={{ height: 0 }}>
        <div
          ref={cardRef}
          style={{
            width: 600,
            padding: 40,
            background: "linear-gradient(135deg, #0A0E1A 0%, #1a1040 100%)",
            fontFamily: "Inter, system-ui, sans-serif",
            color: "white",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
            <div style={{ fontSize: 28, fontWeight: 900, background: "linear-gradient(135deg, #6366F1, #10B981)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              TruthLens
            </div>
            <div style={{ fontSize: 14, color: "#9CA3AF" }}>Credibility Score</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 32, marginBottom: 24 }}>
            <div style={{ position: "relative", width: 120, height: 120 }}>
              <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform: "rotate(-90deg)" }}>
                <circle cx="60" cy="60" r="50" fill="none" stroke="#1f2937" strokeWidth="10" />
                <circle
                  cx="60" cy="60" r="50" fill="none" stroke={gaugeColor} strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${(result.tcs / 100) * 314} 314`}
                />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: 36, fontWeight: 900 }}>{result.tcs}</span>
                <span style={{ fontSize: 10, color: "#9CA3AF" }}>/ 100</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: gaugeColor, textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>
                {result.tcs_label}
              </div>
              {sourceName && <div style={{ fontSize: 14, color: "#9CA3AF" }}>Source: {sourceName}</div>}
              {result.verdict && <div style={{ fontSize: 13, color: "#d1d5db", marginTop: 8, lineHeight: 1.5 }}>{result.verdict}</div>}
            </div>
          </div>

          <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 16, fontSize: 11, color: "#6b7280" }}>
            Analyzed with TruthLens — truthlens-clarity-scanner.lovable.app
          </div>
        </div>
      </div>
    </div>
  );
}
