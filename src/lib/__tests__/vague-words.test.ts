import { describe, it, expect } from "vitest";
import { findVaguePhrases, containsVaguePhrase } from "../vague-words";

describe("findVaguePhrases", () => {
  it("flags known hedge words", () => {
    const matches = findVaguePhrases("Maybe they can pay fees online also.");
    expect(matches.some((m) => m.phrase.toLowerCase() === "maybe")).toBe(true);
  });

  it("flags vague aesthetic descriptors", () => {
    expect(containsVaguePhrase("Keep it simple but attractive.")).toBe(true);
  });

  it("does not flag plain, specific text", () => {
    expect(containsVaguePhrase("Parents should see batch timings.")).toBe(false);
  });

  it("does not false-positive on substrings inside other words", () => {
    // "good" should not match inside "goodness"; "some" should not match "awesome".
    const matches = findVaguePhrases("Her goodness and awesome attitude helped.");
    expect(matches.length).toBe(0);
  });

  it("flags 'other details', 'and more', 'stuff', and 'later' as vague", () => {
    expect(containsVaguePhrase("Parents should see batch timings and other details.")).toBe(true);
    expect(containsVaguePhrase("We want payments, galleries, and more.")).toBe(true);
    expect(containsVaguePhrase("Just the usual stuff.")).toBe(true);
    expect(containsVaguePhrase("We can add reviews later.")).toBe(true);
  });
});
