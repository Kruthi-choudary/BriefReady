// Every "Confirmed" or "Unclear" point must point at real words from the
// source text. This is the enforcement code referenced by the trust rules —
// it is the only thing allowed to decide a quote is real, never the model.
function normalizeWhitespace(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface QuoteLocation {
  start: number;
  end: number;
}

// Tries, in order: exact substring, case-insensitive substring, then a
// whitespace-tolerant match (handles the model normalizing internal
// line breaks/spacing when it copies a quote).
export function locateQuote(
  haystack: string,
  quote: string,
): QuoteLocation | null {
  if (!quote || !quote.trim()) return null;

  const exact = haystack.indexOf(quote);
  if (exact !== -1) return { start: exact, end: exact + quote.length };

  const lowerHaystack = haystack.toLowerCase();
  const lowerQuote = quote.toLowerCase();
  const ci = lowerHaystack.indexOf(lowerQuote);
  if (ci !== -1) return { start: ci, end: ci + quote.length };

  const words = normalizeWhitespace(quote).split(" ").filter(Boolean);
  if (words.length === 0) return null;
  const pattern = new RegExp(words.map(escapeRegExp).join("\\s+"), "i");
  const match = pattern.exec(haystack);
  if (match) return { start: match.index, end: match.index + match[0].length };

  return null;
}

export function quoteExistsIn(haystack: string, quote: string): boolean {
  return locateQuote(haystack, quote) !== null;
}
