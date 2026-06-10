export interface FactCheckResult {
  claim_text: string;
  claimant?: string;
  rating: string;
  publisher: string;
  url?: string;
}

export interface Claim {
  claim: string;
  type: "Verifiable" | "Opinion" | "Speculative";
  consensus_alignment: "High" | "Medium" | "Low" | "Unknown";
  what_to_verify: string;
  fact_check?: FactCheckResult;
}

export interface AnalysisResult {
  tcs: number;
  tcs_label: "LOW CREDIBILITY" | "MODERATE" | "HIGH CREDIBILITY";

  source_score: number;
  source_name: string;
  source_found: boolean;
  source_rating: string;
  source_bias_rating: string;

  claim_match_score: number;
  fact_check_results: FactCheckResult[];

  cross_consensus_score: number;
  cross_source_count: number;

  bias_score: number;
  bias_label: "Low" | "Medium" | "High";

  emotional_score: number;
  emotional_label: "Low" | "Medium" | "High";

  overall_risk_score: number;

  emotionally_loaded_terms: string[];
  speculative_terms: string[];
  claims: Claim[];
  neutral_rewrite: string;
  transparency: {
    top_triggers: string[];
    reasoning: string;
  };

  // TL;DR Summary
  summary_bullets: string[];
  main_topic: string;
  sentiment: "Neutral" | "Positive" | "Negative" | "Alarmist";
  verdict: string;
}
