// Masks contact PII. Run client-side before the message ever leaves the
// browser (see useBriefStudio.handleAnalyze) so raw phone numbers/emails
// never reach our server or the AI provider. The server also runs this
// again on arrival as defense-in-depth — idempotent on already-masked text,
// since the placeholders don't match the PII patterns.
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// Phone-ish: a run of digits/separators (spaces, hyphens, dots, parens),
// optionally starting with + or an opening bracket, 7-15 digits total. Wide
// enough to catch "+91 98765 43210", "(555) 123-4567", "098765.43210", etc.
const PHONE_CANDIDATE_RE = /(?<![\w@.])(\+?\(?\d[\d\s().-]{5,}\d)(?![\w@.])/g;

// Structural look of a calendar date (YYYY-MM-DD or DD/MM/YYYY and the like)
// — these share the "digits + separators" shape with phone numbers but must
// never be masked.
const DATE_LIKE_RES: RegExp[] = [
  /^\d{4}[/.-]\d{1,2}[/.-]\d{1,2}$/,
  /^\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}$/,
];

// A numeric span immediately after a currency symbol or price/budget word is
// a price, not a phone number, even if it happens to land in the same digit
// range (e.g. a large budget figure).
const CURRENCY_CONTEXT_RE =
  /(?:[₹$£€]|\brs\.?|\binr\b|\busd\b|\bbudget\b|\bprice\b|\bcost\b|\brate\b)\s*$/i;

function looksLikeDate(candidate: string): boolean {
  const trimmed = candidate.trim();
  return DATE_LIKE_RES.some((re) => re.test(trimmed));
}

export const EMAIL_PLACEHOLDER = "[email hidden]";
export const PHONE_PLACEHOLDER = "[phone hidden]";
const CONTACT_PLACEHOLDERS = [EMAIL_PLACEHOLDER, PHONE_PLACEHOLDER];
const MAX_WORDS_FOR_CONTACT_ONLY = 5;

// True when a quote is essentially just the client's own contact details
// (shared so the freelancer can reach them) with no other substantive
// content — not a website feature or requirement. Structural: strips the
// masked placeholders out and checks how much text is actually left, rather
// than matching specific wording, so "Call [phone hidden] or mail [email
// hidden]" is excluded while "Add a contact form so visitors can email
// [email hidden] from the site" (a real feature request that happens to
// mention contact details) is not.
export function isContactDetailOnly(quote: string): boolean {
  if (!CONTACT_PLACEHOLDERS.some((p) => quote.includes(p))) return false;
  let remaining = quote;
  for (const p of CONTACT_PLACEHOLDERS) remaining = remaining.split(p).join(" ");
  const words = remaining.trim().split(/\s+/).filter(Boolean);
  return words.length <= MAX_WORDS_FOR_CONTACT_ONLY;
}

export interface MaskResult {
  maskedText: string;
  maskedCount: { emails: number; phones: number };
}

export function maskPII(text: string): MaskResult {
  let emails = 0;
  let phones = 0;

  let masked = text.replace(EMAIL_RE, () => {
    emails++;
    return EMAIL_PLACEHOLDER;
  });

  masked = masked.replace(
    PHONE_CANDIDATE_RE,
    (match: string, _group: string, offset: number, full: string) => {
      if (looksLikeDate(match)) return match;
      const before = full.slice(0, offset);
      if (CURRENCY_CONTEXT_RE.test(before)) return match;
      const digits = match.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 15) return match;
      phones++;
      return PHONE_PLACEHOLDER;
    },
  );

  return { maskedText: masked, maskedCount: { emails, phones } };
}
