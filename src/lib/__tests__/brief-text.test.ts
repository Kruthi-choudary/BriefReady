import { describe, it, expect } from "vitest";
import { buildBriefText } from "../brief-text";
import type { VerifiedFeatureItem, VerifiedNegativeStatement, VerifiedPoint } from "../schema";
import { TEMPLATE_POINT_IDS } from "../template";

function emptyPoints(): VerifiedPoint[] {
  return TEMPLATE_POINT_IDS.map((id) => ({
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
}

describe("buildBriefText", () => {
  it("lists each feature item individually under the features point", () => {
    const points = emptyPoints();
    const featureItems: VerifiedFeatureItem[] = [
      { quote: "online payments", status: "confirmed", note: "Online payments", highlightStart: null, highlightEnd: null },
      { quote: "a members area", status: "unclear", note: "Members area", highlightStart: null, highlightEnd: null },
    ];
    const text = buildBriefText(points, featureItems, []);
    expect(text).toContain("Online payments");
    expect(text).toContain("Members area");
    expect(text).toContain("[Confirmed]");
    expect(text).toContain("[Unclear]");
  });

  it("includes a Not included section for negative statements", () => {
    const points = emptyPoints();
    const negativeStatements: VerifiedNegativeStatement[] = [
      { quote: "We don't want a blog.", note: "Blog excluded.", highlightStart: null, highlightEnd: null },
    ];
    const text = buildBriefText(points, [], negativeStatements);
    expect(text).toContain("NOT INCLUDED");
    expect(text).toContain("We don't want a blog.");
  });

  it("never mentions price/rate — the price guide is never passed in, so it can't leak", () => {
    const points = emptyPoints();
    const text = buildBriefText(points, [], []);
    expect(text.toLowerCase()).not.toContain("hourly rate");
    expect(text.toLowerCase()).not.toContain("suggestion only");
  });
});
