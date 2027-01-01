import { describe, it, expect } from "vitest";
import { computeDetailScore, isReadyToQuote, readyToQuoteBlockers } from "../score";
import type { VerifiedPoint } from "../schema";
import { TEMPLATE_POINT_IDS } from "../template";

const N = TEMPLATE_POINT_IDS.length;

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

// Template order: deliverable, pages, features, written_content,
// visual_style, deadline, budget, review_rounds, hosting_domain,
// definition_of_done, approver.
// Gating points (indices): deliverable=0, pages=1, features=2, deadline=5,
// definition_of_done=9.

describe("computeDetailScore", () => {
  it("weighs confirmed=1, unclear=0.5, missing=0 as a percentage of all points", () => {
    const statuses: VerifiedPoint["status"][] = Array(N).fill("missing");
    statuses[0] = "confirmed";
    statuses[1] = "unclear";
    statuses[2] = "unclear";
    statuses[3] = "unclear";
    statuses[4] = "unclear";
    const score = computeDetailScore(pointsWith(statuses));
    const expectedPercent = Math.round(((1 + 4 * 0.5) / N) * 100);
    expect(score.percent).toBe(expectedPercent);
    expect(score.confirmed).toBe(1);
    expect(score.unclear).toBe(4);
    expect(score.missing).toBe(N - 5);
  });

  it("is 100% with every point confirmed and counts match", () => {
    const score = computeDetailScore(pointsWith(Array(N).fill("confirmed")));
    expect(score.percent).toBe(100);
    expect(score.confirmed).toBe(N);
    expect(score.unclear).toBe(0);
    expect(score.missing).toBe(0);
  });

  it("is 0% when every point is missing", () => {
    const score = computeDetailScore(pointsWith(Array(N).fill("missing")));
    expect(score.percent).toBe(0);
    expect(score.missing).toBe(N);
  });
});

describe("readyToQuote", () => {
  it("only gates on deliverable, pages, features, deadline, and definition of done", () => {
    // Everything confirmed except a non-gating point (written_content, index 3).
    const statuses = Array(N).fill("confirmed") as VerifiedPoint["status"][];
    statuses[3] = "unclear";
    const points = pointsWith(statuses);
    expect(isReadyToQuote(points)).toBe(true);
    expect(readyToQuoteBlockers(points)).toHaveLength(0);
  });

  it("is not ready while a gating point (e.g. deadline) isn't confirmed", () => {
    const statuses = Array(N).fill("confirmed") as VerifiedPoint["status"][];
    statuses[5] = "unclear"; // deadline
    const points = pointsWith(statuses);
    expect(isReadyToQuote(points)).toBe(false);
    const blockers = readyToQuoteBlockers(points);
    expect(blockers).toHaveLength(1);
    expect(blockers[0].id).toBe("deadline");
  });

  it("is ready once all gating points are confirmed, regardless of the rest", () => {
    const statuses = Array(N).fill("missing") as VerifiedPoint["status"][];
    statuses[0] = "confirmed"; // deliverable
    statuses[1] = "confirmed"; // pages
    statuses[2] = "confirmed"; // features
    statuses[5] = "confirmed"; // deadline
    statuses[9] = "confirmed"; // definition_of_done
    const points = pointsWith(statuses);
    expect(isReadyToQuote(points)).toBe(true);
    expect(readyToQuoteBlockers(points)).toHaveLength(0);
  });
});
