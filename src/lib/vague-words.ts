// A static, auditable list of hedge/vague words. This is the backbone of
// "vague wording is never Confirmed" — it does not depend on the AI noticing
// anything, so it still works even on the rule-based fallback path.
export const VAGUE_PHRASES: string[] = [
  "maybe",
  "perhaps",
  "probably",
  "possibly",
  "might",
  "could be",
  "kind of",
  "sort of",
  "roughly",
  "approximately",
  "around",
  "a few",
  "some",
  "several",
  "various",
  "etc",
  "and so on",
  "and stuff",
  "simple",
  "attractive",
  "nice",
  "good",
  "basic",
  "modern",
  "professional",
  "clean",
  "flexible",
  "user friendly",
  "user-friendly",
  "asap",
  "soon",
  "as soon as possible",
  "if possible",
  "ideally",
  "we'll see",
  "not sure",
  "i think",
  "i guess",
  "more or less",
  "tbd",
  "to be decided",
  "something like",
  "along those lines",
  "other details",
  "and more",
  "stuff",
  "other stuff",
  "later",
  "whatever",
  "the usual",
  "among other things",
  "and whatnot",
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface VagueMatch {
  phrase: string;
  index: number;
  length: number;
}

// Finds every vague-phrase occurrence in `text`, case-insensitive, on word
// boundaries where the phrase is alphabetic.
export function findVaguePhrases(text: string): VagueMatch[] {
  const matches: VagueMatch[] = [];
  for (const phrase of VAGUE_PHRASES) {
    const pattern = new RegExp(`\\b${escapeRegExp(phrase)}\\b`, "gi");
    let m: RegExpExecArray | null;
    while ((m = pattern.exec(text)) !== null) {
      matches.push({ phrase: m[0], index: m.index, length: m[0].length });
      if (m.index === pattern.lastIndex) pattern.lastIndex++;
    }
  }
  return matches.sort((a, b) => a.index - b.index);
}

export function containsVaguePhrase(text: string): boolean {
  return findVaguePhrases(text).length > 0;
}
