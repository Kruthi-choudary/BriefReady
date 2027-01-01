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
});
export type AiContradiction = z.infer<typeof AiContradictionSchema>;

export const AiAnalysisSchema = z.object({
  points: z.array(AiPointSchema).length(10),
  vagueWords: z.array(AiVagueWordSchema),
  questions: z.array(AiQuestionSchema),
  expectations: z.array(AiExpectationSchema),
  contradictions: z.array(AiContradictionSchema),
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

export interface AnalyzeResult {
  points: VerifiedPoint[];
  vagueWords: VerifiedVagueWord[];
  questions: AiQuestion[];
  expectations: AiExpectation[];
  contradictions: AiContradiction[];
  usedFallback: boolean;
  fallbackReason: string | null;
}
