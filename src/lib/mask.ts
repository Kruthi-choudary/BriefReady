// Masks contact PII. Run client-side before the message ever leaves the
// browser (see useBriefStudio.handleAnalyze) so raw phone numbers/emails
// never reach our server or the AI provider. The server also runs this
// again on arrival as defense-in-depth — idempotent on already-masked text,
// since the placeholders don't match the PII patterns.
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// Phone-ish: a run of digits/separators, 7+ digits total, optionally starting with +.
const PHONE_CANDIDATE_RE = /(?<![\w@.])(\+?\d[\d\s().-]{5,}\d)(?![\w@.])/g;

export interface MaskResult {
  maskedText: string;
  maskedCount: { emails: number; phones: number };
}

export function maskPII(text: string): MaskResult {
  let emails = 0;
  let phones = 0;

  let masked = text.replace(EMAIL_RE, () => {
    emails++;
    return "[email hidden]";
  });

  masked = masked.replace(PHONE_CANDIDATE_RE, (match) => {
    const digits = match.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) return match;
    phones++;
    return "[phone hidden]";
  });

  return { maskedText: masked, maskedCount: { emails, phones } };
}
