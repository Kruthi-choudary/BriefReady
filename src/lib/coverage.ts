import { locateQuote } from "./quotes";
import { splitSentences } from "./sentences";
import type {
  AiContradiction,
  VerifiedFeatureItem,
  VerifiedNegativeStatement,
  VerifiedPoint,
  VerifiedVagueWord,
} from "./schema";

interface Range {
  start: number;
  end: number;
}

function mergeRanges(ranges: Range[]): Range[] {
  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  const merged: Range[] = [];
  for (const r of sorted) {
    const last = merged[merged.length - 1];
    if (last && r.start <= last.end) {
      last.end = Math.max(last.end, r.end);
    } else {
      merged.push({ ...r });
    }
  }
  return merged;
}

function overlapLength(range: Range, merged: Range[]): number {
  let total = 0;
  for (const m of merged) {
    const start = Math.max(range.start, m.start);
    const end = Math.min(range.end, m.end);
    if (end > start) total += end - start;
  }
  return total;
}

// Every sentence in the original message must be either quoted by something
// we extracted, or surfaced verbatim so nothing is silently lost. A sentence
// counts as "covered" once at least half its characters fall inside some
// verified quote's span — quotes are usually short phrases within a longer
// sentence, not the whole sentence, so exact-match would under-count.
export function buildCoverageNotes(
  originalText: string,
  covered: {
    points: VerifiedPoint[];
    vagueWords: VerifiedVagueWord[];
    negativeStatements: VerifiedNegativeStatement[];
    contradictions: AiContradiction[];
    featureItems?: VerifiedFeatureItem[];
  },
): string[] {
  const quotes: string[] = [
    ...covered.points.map((p) => p.quote).filter((q): q is string => !!q),
    ...covered.vagueWords.map((v) => v.quote),
    ...covered.negativeStatements.map((n) => n.quote),
    ...covered.contradictions.flatMap((c) => [c.quoteA, c.quoteB]),
    ...(covered.featureItems ?? []).map((f) => f.quote),
  ];

  const ranges: Range[] = [];
  for (const q of quotes) {
    const loc = locateQuote(originalText, q);
    if (loc) ranges.push(loc);
  }
  const merged = mergeRanges(ranges);

  const sentences = splitSentences(originalText);
  const notes: string[] = [];
  let cursor = 0;

  for (const sentence of sentences) {
    const idx = originalText.indexOf(sentence, cursor);
    if (idx === -1) continue;
    const range: Range = { start: idx, end: idx + sentence.length };
    cursor = range.end;

    const covered = overlapLength(range, merged);
    const fraction = covered / (range.end - range.start);
    if (fraction < 0.5) notes.push(sentence);
  }

  return notes;
}
