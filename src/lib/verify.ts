import { AiAnalysis } from "./schema";
import type {
  AnalyzeResult,
  VerifiedPoint,
  VerifiedVagueWord,
} from "./schema";
import { locateQuote } from "./quotes";
import { containsVaguePhrase } from "./vague-words";
import { TEMPLATE_POINT_IDS } from "./template";

// Runs every AI point/vague-word through quote verification against the
// text actually sent to the model (maskedText), then locates the matching
// span in the original, unmasked message for highlighting. A quote that
// can't be verified is discarded — the point drops to "missing" rather than
// keeping an unverified "fact".
export function verifyAnalysis(
  ai: AiAnalysis,
  maskedText: string,
  originalText: string,
): AnalyzeResult {
  const points: VerifiedPoint[] = TEMPLATE_POINT_IDS.map((id) => {
    const aiPoint = ai.points.find((p) => p.id === id);
    if (!aiPoint) {
      return {
        id,
        status: "missing",
        quote: null,
        note: "Not returned by the model.",
        source: "ai",
        quoteVerified: false,
        demotedFromConfirmed: false,
        highlightStart: null,
        highlightEnd: null,
      };
    }

    if (aiPoint.status === "missing" || !aiPoint.quote) {
      return {
        id,
        status: "missing",
        quote: null,
        note: aiPoint.note,
        source: "ai",
        quoteVerified: false,
        demotedFromConfirmed: false,
        highlightStart: null,
        highlightEnd: null,
      };
    }

    const verifiedInMasked = locateQuote(maskedText, aiPoint.quote);
    if (!verifiedInMasked) {
      return {
        id,
        status: "missing",
        quote: null,
        note: "The model's quote could not be found in the message, so this point was discarded rather than kept as a guess.",
        source: "ai",
        quoteVerified: false,
        demotedFromConfirmed: false,
        highlightStart: null,
        highlightEnd: null,
      };
    }

    const isVague = containsVaguePhrase(aiPoint.quote);
    const finalStatus =
      aiPoint.status === "confirmed" && isVague ? "unclear" : aiPoint.status;

    const locInOriginal = locateQuote(originalText, aiPoint.quote);
    const loc = locInOriginal ?? verifiedInMasked;

    return {
      id,
      status: finalStatus,
      quote: aiPoint.quote,
      note: aiPoint.note,
      source: "ai",
      quoteVerified: true,
      demotedFromConfirmed: finalStatus !== aiPoint.status,
      highlightStart: locInOriginal ? loc.start : null,
      highlightEnd: locInOriginal ? loc.end : null,
    };
  });

  const vagueWords: VerifiedVagueWord[] = ai.vagueWords
    .filter((v) => locateQuote(maskedText, v.quote))
    .map((v) => {
      const loc = locateQuote(originalText, v.quote);
      return {
        quote: v.quote,
        reason: v.reason,
        highlightStart: loc?.start ?? null,
        highlightEnd: loc?.end ?? null,
      };
    });

  const questions = ai.questions.filter(
    (q) => q.text && q.text.trim().length > 0,
  );

  const expectations = ai.expectations.filter((e) =>
    locateQuote(maskedText, e.quote),
  );

  const contradictions = ai.contradictions.filter(
    (c) => locateQuote(maskedText, c.quoteA) && locateQuote(maskedText, c.quoteB),
  );

  return {
    points,
    vagueWords,
    questions,
    expectations,
    contradictions,
    usedFallback: false,
    fallbackReason: null,
  };
}
