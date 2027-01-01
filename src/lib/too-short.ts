// Cheap, deterministic, no API call needed: a handful of words can't
// describe a project either way, so there's no point spending a Groq
// request finding that out.
export function looksTooShortToBeARequest(text: string): boolean {
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  return trimmed.length < 12 || words.length < 3;
}
