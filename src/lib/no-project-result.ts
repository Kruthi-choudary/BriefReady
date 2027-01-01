import type { AnalyzeResult, VerifiedPoint } from "./schema";
import { TEMPLATE_POINT_IDS } from "./template";

// Shared by the cheap pre-AI length check, the AI path (isProjectRequest ===
// false), and the fallback path (zero keyword hits) — one honest "there's
// nothing to build a brief from here" result instead of three slightly
// different ways of faking one.
export function buildNoProjectResult(opts?: {
  usedFallback?: boolean;
  fallbackReason?: string | null;
}): AnalyzeResult {
  const points: VerifiedPoint[] = TEMPLATE_POINT_IDS.map((id) => ({
    id,
    status: "missing",
    quote: null,
    note: "",
    source: "ai",
    quoteVerified: false,
    demotedFromConfirmed: false,
    highlightStart: null,
    highlightEnd: null,
  }));

  return {
    points,
    vagueWords: [],
    questions: [],
    expectations: [],
    contradictions: [],
    negativeStatements: [],
    featureItems: [],
    otherNotes: [],
    usedFallback: opts?.usedFallback ?? false,
    fallbackReason: opts?.fallbackReason ?? null,
    noProjectRequestFound: true,
  };
}
