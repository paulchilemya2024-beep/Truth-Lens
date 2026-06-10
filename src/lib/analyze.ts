import { supabase } from "@/integrations/supabase/client";
import type { AnalysisResult } from "@/types/analysis";

export async function analyzeCredibility(
  articleText: string,
  sourceName?: string,
  outputLanguage?: string
): Promise<AnalysisResult> {
  const { data, error } = await supabase.functions.invoke("analyze-credibility", {
    body: { articleText, sourceName, outputLanguage },
  });

  if (error) {
    throw new Error(error.message || "Analysis failed. Please try again.");
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data as AnalysisResult;
}
