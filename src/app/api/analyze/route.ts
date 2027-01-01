import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { maskPII } from "@/lib/mask";
import { checkRateLimit } from "@/lib/ratelimit";
import { callGroqJson, GroqError } from "@/lib/groq";
import { SYSTEM_PROMPT, buildUserPrompt, RETRY_SUFFIX } from "@/lib/prompt";
import { AiAnalysisSchema } from "@/lib/schema";
import { verifyAnalysis } from "@/lib/verify";
import { runFallback } from "@/lib/fallback";
import { buildNoProjectResult } from "@/lib/no-project-result";
import { looksTooShortToBeARequest } from "@/lib/too-short";

const RequestSchema = z.object({
  message: z.string().min(1).max(8000),
});

function stripJsonFences(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return (fenced ? fenced[1] : text).trim();
}

async function getValidatedAnalysis(userPrompt: string) {
  const raw = await callGroqJson(SYSTEM_PROMPT, userPrompt);
  const parsed = JSON.parse(stripJsonFences(raw));
  return AiAnalysisSchema.parse(parsed);
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anonymous";
  const { allowed, remaining } = checkRateLimit(ip);
  if (!allowed) {
    return NextResponse.json(
      { error: "Rate limit reached. Please wait a few minutes and try again." },
      { status: 429 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsedBody = RequestSchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: "Expected a non-empty `message` string (max 8000 characters)." },
      { status: 400 },
    );
  }

  const originalText = parsedBody.data.message;

  if (looksTooShortToBeARequest(originalText)) {
    return NextResponse.json({ ...buildNoProjectResult(), rateLimitRemaining: remaining });
  }

  const { maskedText } = maskPII(originalText);
  const userPrompt = buildUserPrompt(maskedText);

  let fallbackReason: string | null = null;

  try {
    const analysis = await getValidatedAnalysis(userPrompt);
    const result = verifyAnalysis(analysis, maskedText, maskedText);
    return NextResponse.json({ ...result, rateLimitRemaining: remaining });
  } catch (err) {
    fallbackReason = err instanceof Error ? err.message : "Unknown AI error.";
  }

  try {
    const analysis = await getValidatedAnalysis(userPrompt + RETRY_SUFFIX);
    const result = verifyAnalysis(analysis, maskedText, maskedText);
    return NextResponse.json({ ...result, rateLimitRemaining: remaining });
  } catch (err) {
    if (!(err instanceof GroqError)) {
      fallbackReason = `AI response could not be validated: ${
        err instanceof Error ? err.message : "unknown error"
      }`;
    }
  }

  // Defense-in-depth: the fallback path must see the same masked text as
  // the AI path, never the raw original, in case a caller bypasses the
  // client-side masking step.
  const fallbackResult = runFallback(maskedText);
  return NextResponse.json({
    ...fallbackResult,
    fallbackReason: fallbackReason ?? "The AI model was unavailable.",
    rateLimitRemaining: remaining,
  });
}
