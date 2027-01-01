import { z } from "zod";
import { TEMPLATE_POINT_IDS } from "./template";

export const POINT_STATUSES = ["confirmed", "unclear", "missing"] as const;
export type PointStatus = (typeof POINT_STATUSES)[number];

export const PRIORITIES = ["high", "medium", "low"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const EXPECTATION_RATINGS = [
  "reasonable",
  "needs_discussion",
  "risky",
] as const;
export type ExpectationRating = (typeof EXPECTATION_RATINGS)[number];

// What we ask the model to return. Quotes are verified against the actual
// message by our own code after this — the model's word is never trusted
// on its own (see lib/verify.ts).
export const AiPointSchema = z.object({
  id: z.enum(TEMPLATE_POINT_IDS),
  status: z.enum(POINT_STATUSES),
  quote: z.string().nullable(),
  note: z.string(),
});
export type AiPoint = z.infer<typeof AiPointSchema>;

export const AiQuestionSchema = z.object({
  id: z.string(),
  relatedPointId: z.enum(TEMPLATE_POINT_IDS).nullable(),
  text: z.string(),
  priority: z.enum(PRIORITIES),
  optionA: z.string().nullable(),
  optionB: z.string().nullable(),
  optionC: z.string().nullable(),
});
export type AiQuestion = z.infer<typeof AiQuestionSchema>;

export const AiVagueWordSchema = z.object({
  quote: z.string(),
  reason: z.string(),
});
export type AiVagueWord = z.infer<typeof AiVagueWordSchema>;

export const AiExpectationSchema = z.object({
  quote: z.string(),
  rating: z.enum(EXPECTATION_RATINGS),
  reason: z.string(),
});
export type AiExpectation = z.infer<typeof AiExpectationSchema>;

export const AiContradictionSchema = z.object({
  quoteA: z.string(),
  quoteB: z.string(),
  explanation: z.string(),
  // Set when the clash means a template point can't be trusted as
  // confirmed — e.g. "no contact form" vs "visitors should be able to
  // email us" both touch feature_list. Null for contradictions that don't
  // map to one of the fixed points.
  relatedPointId: z.enum(TEMPLATE_POINT_IDS).nullable(),
});
export type AiContradiction = z.infer<typeof AiContradictionSchema>;

// Explicit exclusions the client stated ("no X", "don't want Y"). These are
// never silently dropped — every one becomes a "Not included" item.
export const AiNegativeStatementSchema = z.object({
  quote: z.string(),
  note: z.string(),
});
export type AiNegativeStatement = z.infer<typeof AiNegativeStatementSchema>;

// Every distinct feature the client mentioned gets its own item — a single
// "features" checklist point can't represent "payments: confirmed, gallery:
// unclear" as one status. The checklist point's status is derived from these
// (see lib/verify.ts), not trusted directly from the model.
export const AiFeatureItemSchema = z.object({
  quote: z.string(),
  status: z.enum(["confirmed", "unclear"]),
  note: z.string(),
});
export type AiFeatureItem = z.infer<typeof AiFeatureItemSchema>;

export const AiAnalysisSchema = z.object({
  points: z.array(AiPointSchema).length(TEMPLATE_POINT_IDS.length),
  vagueWords: z.array(AiVagueWordSchema),
  questions: z.array(AiQuestionSchema),
  expectations: z.array(AiExpectationSchema),
  contradictions: z.array(AiContradictionSchema),
  negativeStatements: z.array(AiNegativeStatementSchema),
  featureItems: z.array(AiFeatureItemSchema),
  // False when the message is empty, nonsensical, or isn't a request to build
  // something at all — lets the caller show "no project request was found"
  // instead of fabricating a brief out of nothing. Defaults true so an older
  // or slightly malformed model reply doesn't wrongly blank out a real brief.
  isProjectRequest: z.boolean().default(true),
});
export type AiAnalysis = z.infer<typeof AiAnalysisSchema>;

// What the UI actually renders, after quote verification / demotion. This is
// the only shape the frontend is allowed to trust as "checked".
export interface VerifiedPoint {
  id: (typeof TEMPLATE_POINT_IDS)[number];
  status: PointStatus;
  quote: string | null;
  note: string;
  source: "ai" | "fallback" | "user";
  quoteVerified: boolean;
  demotedFromConfirmed: boolean;
  highlightStart: number | null;
  highlightEnd: number | null;
}

export interface VerifiedVagueWord {
  quote: string;
  reason: string;
  highlightStart: number | null;
  highlightEnd: number | null;
}

export interface VerifiedNegativeStatement {
  quote: string;
  note: string;
  highlightStart: number | null;
  highlightEnd: number | null;
}

export interface VerifiedFeatureItem {
  quote: string;
  status: "confirmed" | "unclear";
  note: string;
  highlightStart: number | null;
  highlightEnd: number | null;
}

export interface AnalyzeResult {
  points: VerifiedPoint[];
  vagueWords: VerifiedVagueWord[];
  questions: AiQuestion[];
  expectations: AiExpectation[];
  contradictions: AiContradiction[];
  negativeStatements: VerifiedNegativeStatement[];
  featureItems: VerifiedFeatureItem[];
  // Sentences from the original message that no quote above covers — so
  // nothing is silently lost even if it didn't fit a category.
  otherNotes: string[];
  usedFallback: boolean;
  fallbackReason: string | null;
  // True when the message wasn't a project request at all (empty, too
  // short, or off-topic) — the UI shows a plain notice instead of a brief.
  noProjectRequestFound: boolean;
}
