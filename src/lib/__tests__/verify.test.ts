import { describe, it, expect } from "vitest";
import { verifyAnalysis } from "../verify";
import type { AiAnalysis } from "../schema";
import { TEMPLATE_POINT_IDS } from "../template";

function baseAnalysis(overrides: Partial<AiAnalysis["points"][number]>[] = []): AiAnalysis {
  const points = TEMPLATE_POINT_IDS.map((id) => ({
    id,
    status: "missing" as const,
    quote: null,
    note: "not mentioned",
  }));
  overrides.forEach((o, i) => Object.assign(points[i], o));
  return { points, vagueWords: [], questions: [], expectations: [], contradictions: [] };
}

describe("verifyAnalysis", () => {
  const original = `Hello, we run coaching classes and want a website before admissions open. Parents should see batch timings and other details. Maybe they can pay fees online also. Keep it simple but attractive.`;

  it("keeps a confirmed point whose quote is real", () => {
    const analysis = baseAnalysis([
      { status: "confirmed", quote: "Parents should see batch timings", note: "stated" },
    ]);
    const result = verifyAnalysis(analysis, original, original);
    expect(result.points[0].status).toBe("confirmed");
    expect(result.points[0].quoteVerified).toBe(true);
    expect(result.points[0].highlightStart).not.toBeNull();
  });

  it("discards a point whose quote does not exist in the message (hallucination guard)", () => {
    const analysis = baseAnalysis([
      { status: "confirmed", quote: "free domain for life", note: "invented" },
    ]);
    const result = verifyAnalysis(analysis, original, original);
    expect(result.points[0].status).toBe("missing");
    expect(result.points[0].quote).toBeNull();
    expect(result.points[0].quoteVerified).toBe(false);
  });

  it("demotes a confirmed point to unclear when the quote contains vague wording", () => {
    const analysis = baseAnalysis([
      { status: "confirmed", quote: "Maybe they can pay fees online also", note: "stated" },
    ]);
    const result = verifyAnalysis(analysis, original, original);
    expect(result.points[0].status).toBe("unclear");
    expect(result.points[0].demotedFromConfirmed).toBe(true);
  });

  it("drops a vague-word entry whose quote is not actually in the message", () => {
    const analysis = baseAnalysis();
    analysis.vagueWords.push({ quote: "not really present", reason: "made up" });
    const result = verifyAnalysis(analysis, original, original);
    expect(result.vagueWords).toHaveLength(0);
  });

  it("keeps a vague-word entry whose quote is real", () => {
    const analysis = baseAnalysis();
    analysis.vagueWords.push({ quote: "simple but attractive", reason: "subjective" });
    const result = verifyAnalysis(analysis, original, original);
    expect(result.vagueWords).toHaveLength(1);
    expect(result.vagueWords[0].highlightStart).not.toBeNull();
  });

  it("verifies quotes against the masked text actually sent to the model", () => {
    const masked = original.replace("Maybe they can pay fees online also", "[redacted]");
    const analysis = baseAnalysis([
      { status: "confirmed", quote: "[redacted]", note: "masked span" },
    ]);
    const result = verifyAnalysis(analysis, masked, original);
    expect(result.points[0].quoteVerified).toBe(true);
    // Not findable in the original (it was masked out), so no highlight offset.
    expect(result.points[0].highlightStart).toBeNull();
  });
});
