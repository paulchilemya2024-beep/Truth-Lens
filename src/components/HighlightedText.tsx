import { useMemo } from "react";
import type { AnalysisResult } from "@/types/analysis";

interface HighlightedTextProps {
  text: string;
  analysis: AnalysisResult;
}

interface Segment {
  text: string;
  type: "emotional" | "speculative" | "normal";
}

const SOCIAL_JUNK_RE = /^[\s,|·•\-/]*(facebook|twitter|tweet|threads|email|link|whatsapp|linkedin|pinterest|reddit|telegram|instagram|tiktok|youtube|snapchat|print|share|copy|comment|subscribe|sign up|log in|newsletter|advertisement|sponsored|related|trending|popular|follow us|more from|read more|next article|previous|tags?:|topics?:|categories?:|photo:|image:|caption:|credit:|getty|shutterstock|ap photo)[\s,|·•\-/]*$/i;

const WIKI_JUNK_RE = /^(CS1 maint|Pages using|Articles (containing|with|needing|lacking|using)|All articles|Wikipedia articles|Webarchive template|Use [a-z]+ dates|Short description|Commons category|All pages|Harv and Sfn|ISSN|ISBN|OCLC|PMID|doi:|S2CID|Bibcode|arXiv|hdl:|Retrieved|External links|See also|References|Further reading|Notes and references|Bibliography|Sources|Navigation menu|\^|← |→ |\[edit\]|\[\d+\]|This article|This section|Main article)/i;

function cleanTextForDisplay(text: string): string {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(line => {
      if (line.length < 40) return false;
      if (SOCIAL_JUNK_RE.test(line)) return false;
      if (WIKI_JUNK_RE.test(line)) return false;
      if (!line.includes(' ')) return false;
      // Filter lines that look like citation/reference fragments
      if (/^\[\d+\]/.test(line) || /^\d+\.\s*\^/.test(line)) return false;
      // Filter lines that are mostly special characters or numbers
      const letterRatio = (line.match(/[a-zA-Z\u00C0-\u024F\u0400-\u04FF]/g) || []).length / line.length;
      if (letterRatio < 0.5 && line.length < 80) return false;
      // Filter lines without a proper sentence structure (no period, question mark, or comma)
      if (!/[.!?,;:]/.test(line) && line.length < 80) return false;
      return true;
    })
    .join('\n\n');
}

export function HighlightedText({ text, analysis }: HighlightedTextProps) {
  const segments = useMemo(() => {
    const cleanedText = cleanTextForDisplay(text);

    const allTerms: { term: string; type: "emotional" | "speculative" }[] = [
      ...analysis.emotionally_loaded_terms.map((t) => ({ term: t, type: "emotional" as const })),
      ...analysis.speculative_terms.map((t) => ({ term: t, type: "speculative" as const })),
    ];

    if (allTerms.length === 0) return [{ text: cleanedText, type: "normal" as const }];

    allTerms.sort((a, b) => b.term.length - a.term.length);

    const escapedTerms = allTerms.map((t) => ({
      ...t,
      regex: new RegExp(`(${t.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"),
    }));

    const matches: { start: number; end: number; type: "emotional" | "speculative" }[] = [];

    for (const { regex, type } of escapedTerms) {
      let match;
      while ((match = regex.exec(cleanedText)) !== null) {
        const start = match.index;
        const end = start + match[0].length;
        const overlaps = matches.some((m) => start < m.end && end > m.start);
        if (!overlaps) {
          matches.push({ start, end, type });
        }
      }
    }

    matches.sort((a, b) => a.start - b.start);

    const result: Segment[] = [];
    let cursor = 0;

    for (const m of matches) {
      if (m.start > cursor) {
        result.push({ text: cleanedText.slice(cursor, m.start), type: "normal" });
      }
      result.push({ text: cleanedText.slice(m.start, m.end), type: m.type });
      cursor = m.end;
    }

    if (cursor < cleanedText.length) {
      result.push({ text: cleanedText.slice(cursor), type: "normal" });
    }

    return result;
  }, [text, analysis]);

  return (
    <div className="whitespace-pre-wrap leading-7 text-foreground">
      {segments.map((seg, i) => {
        if (seg.type === "emotional") {
          return (
            <mark
              key={i}
              className="rounded-sm bg-destructive/30 px-1 py-0.5 text-red-200"
              title="Emotionally loaded"
            >
              {seg.text}
            </mark>
          );
        }
        if (seg.type === "speculative") {
          return (
            <mark
              key={i}
              className="rounded-sm bg-score-moderate/30 px-1 py-0.5 text-amber-200"
              title="Speculative / uncertain"
            >
              {seg.text}
            </mark>
          );
        }
        return <span key={i}>{seg.text}</span>;
      })}
    </div>
  );
}
