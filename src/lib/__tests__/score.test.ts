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

// Template order: pages, features, written_content, visual_style, deadline,
// budget, review_rounds, hosting_domain, definition_of_done, approver.
// Gating points (indices): pages=0, features=1, deadline=4, definition_of_done=8.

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
    const score = computeDetailScore(pointsWith(statuses));
    expect(score.percent).toBe(30);
    expect(score.confirmed).toBe(1);
    expect(score.unclear).toBe(4);
    expect(score.missing).toBe(5);
  });

  it("is 100% with all 10 confirmed and counts match", () => {
    const score = computeDetailScore(pointsWith(Array(10).fill("confirmed")));
    expect(score.percent).toBe(100);
    expect(score.confirmed).toBe(10);
    expect(score.unclear).toBe(0);
    expect(score.missing).toBe(0);
  });

  it("is 0% when every point is missing", () => {
    const score = computeDetailScore(pointsWith(Array(10).fill("missing")));
    expect(score.percent).toBe(0);
    expect(score.missing).toBe(10);
  });
});

describe("readyToQuote", () => {
  it("only gates on pages, features, deadline, and definition of done", () => {
    // Everything confirmed except a non-gating point (visual_style, index 3).
    const statuses = Array(10).fill("confirmed") as VerifiedPoint["status"][];
    statuses[3] = "unclear";
    const points = pointsWith(statuses);
    expect(isReadyToQuote(points)).toBe(true);
    expect(readyToQuoteBlockers(points)).toHaveLength(0);
  });

  it("is not ready while a gating point (e.g. deadline) isn't confirmed", () => {
    const statuses = Array(10).fill("confirmed") as VerifiedPoint["status"][];
    statuses[4] = "unclear"; // deadline
    const points = pointsWith(statuses);
    expect(isReadyToQuote(points)).toBe(false);
    const blockers = readyToQuoteBlockers(points);
    expect(blockers).toHaveLength(1);
    expect(blockers[0].id).toBe("deadline");
  });

  it("is ready once all four gating points are confirmed, regardless of the rest", () => {
    const statuses = Array(10).fill("missing") as VerifiedPoint["status"][];
    statuses[0] = "confirmed"; // pages
    statuses[1] = "confirmed"; // features
    statuses[4] = "confirmed"; // deadline
    statuses[8] = "confirmed"; // definition_of_done
    const points = pointsWith(statuses);
    expect(isReadyToQuote(points)).toBe(true);
    expect(readyToQuoteBlockers(points)).toHaveLength(0);
  });
});
