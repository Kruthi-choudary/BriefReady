import { describe, it, expect } from "vitest";
import { locateQuote, quoteExistsIn } from "../quotes";

describe("locateQuote", () => {
  const text = "Parents should see batch timings and other details.";

  it("finds an exact substring", () => {
    const loc = locateQuote(text, "batch timings");
    expect(loc).not.toBeNull();
    expect(text.slice(loc!.start, loc!.end)).toBe("batch timings");
  });

  it("finds a case-insensitive match", () => {
    const loc = locateQuote(text, "BATCH TIMINGS");
    expect(loc).not.toBeNull();
  });

  it("tolerates internal whitespace differences", () => {
    const loc = locateQuote(text, "batch   timings");
    expect(loc).not.toBeNull();
  });

  it("returns null for text the model invented", () => {
    const loc = locateQuote(text, "free lifetime hosting included");
    expect(loc).toBeNull();
  });

  it("returns null for an empty quote", () => {
    expect(locateQuote(text, "")).toBeNull();
  });

  it("quoteExistsIn mirrors locateQuote", () => {
    expect(quoteExistsIn(text, "batch timings")).toBe(true);
    expect(quoteExistsIn(text, "made up phrase")).toBe(false);
  });
});
