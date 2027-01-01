import { describe, it, expect } from "vitest";
import { computeDetailScore, isReadyToQuote, readyToQuoteBlockers } from "../score";
import type { VerifiedPoint } from "../schema";
import { TEMPLATE_POINT_IDS } from "../template";

function pointsWith(statuses: VerifiedPoint["status"][]): VerifiedPoint[] {
  return TEMPLATE_POINT_IDS.map((id, i) => ({
    id,
    status: statuses[i],
    quote: statuses[i] === "missing" ? null : "x",
    note: "",
    source: "ai" as const,
    quoteVerified: statuses[i] !== "missing",
    demotedFromConfirmed: false,
    highlightStart: null,
    highlightEnd: null,
  }));
}

describe("computeDetailScore", () => {
  it("matches the worked example from the brief: 1 clear, 4 unclear, 5 missing -> 30%", () => {
    const statuses: VerifiedPoint["status"][] = [
      "confirmed",
      "unclear",
      "unclear",
      "unclear",
      "unclear",
      "missing",
      "missing",
      "missing",
      "missing",
      "missing",
    ];
    expect(computeDetailScore(pointsWith(statuses))).toBe(30);
  });

  it("is 100 when every point is confirmed", () => {
    expect(computeDetailScore(pointsWith(Array(10).fill("confirmed")))).toBe(100);
  });

  it("is 0 when every point is missing", () => {
    expect(computeDetailScore(pointsWith(Array(10).fill("missing")))).toBe(0);
  });
});

describe("readyToQuote", () => {
  it("is not ready while any point is unclear or missing", () => {
    const statuses = Array(10).fill("confirmed") as VerifiedPoint["status"][];
    statuses[3] = "unclear";
    const points = pointsWith(statuses);
    expect(isReadyToQuote(points)).toBe(false);
    expect(readyToQuoteBlockers(points)).toHaveLength(1);
  });

  it("is ready only when all 10 points are confirmed", () => {
    const points = pointsWith(Array(10).fill("confirmed"));
    expect(isReadyToQuote(points)).toBe(true);
    expect(readyToQuoteBlockers(points)).toHaveLength(0);
  });
});
