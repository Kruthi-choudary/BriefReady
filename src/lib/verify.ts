import { AiAnalysis } from "./schema";
import type {
  AiQuestion,
  AnalyzeResult,
  VerifiedFeatureItem,
  VerifiedNegativeStatement,
  VerifiedPoint,
  VerifiedVagueWord,
} from "./schema";
import { locateQuote } from "./quotes";
import { containsVaguePhrase } from "./vague-words";
import { TEMPLATE_POINT_IDS } from "./template";
import { buildCoverageNotes } from "./coverage";
import { buildNoProjectResult } from "./no-project-result";
import { isContactDetailOnly } from "./mask";

const PRIORITY_RANK: Record<AiQuestion["priority"], number> = { high: 0, medium: 1, low: 2 };

function verifyPoint(
  aiPoint: AiAnalysis["points"][number] | undefined,
  id: (typeof TEMPLATE_POINT_IDS)[number],
  maskedText: string,
  originalText: string,
): VerifiedPoint {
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
  const finalStatus = aiPoint.status === "confirmed" && isVague ? "unclear" : aiPoint.status;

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
}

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
  if (ai.isProjectRequest === false) {
    return buildNoProjectResult();
  }

  const points: VerifiedPoint[] = TEMPLATE_POINT_IDS.map((id) =>
    verifyPoint(
      ai.points.find((p) => p.id === id),
      id,
      maskedText,
      originalText,
    ),
  );

  // A sentence that's purely the client's own contact details (so the
  // freelancer can reach them) is not a website feature, even if the model
  // quoted it as one — discard it here rather than trusting the label.
  // It isn't lost: with no quote claiming it, the coverage pass below
  // surfaces it under "Other notes" instead.
  const featuresPointBase = points.find((p) => p.id === "features")!;
  if (featuresPointBase.quote && isContactDetailOnly(featuresPointBase.quote)) {
    featuresPointBase.status = "missing";
    featuresPointBase.quote = null;
    featuresPointBase.note = "Discarded: this only gave contact details, not a website feature.";
    featuresPointBase.quoteVerified = false;
    featuresPointBase.demotedFromConfirmed = false;
    featuresPointBase.highlightStart = null;
    featuresPointBase.highlightEnd = null;
  }

  // Every distinct feature gets its own verified item — never trust a
  // single aggregate status for what might be a mixed confirmed/unclear list.
  const featureItems: VerifiedFeatureItem[] = ai.featureItems
    .filter((f) => locateQuote(maskedText, f.quote))
    .filter((f) => !isContactDetailOnly(f.quote))
    .map((f) => {
      const loc = locateQuote(originalText, f.quote);
      const isVague = containsVaguePhrase(f.quote);
      return {
        quote: f.quote,
        status: f.status === "confirmed" && isVague ? "unclear" : f.status,
        note: f.note,
        highlightStart: loc?.start ?? null,
        highlightEnd: loc?.end ?? null,
      };
    });

  // The "features" checklist point is derived from featureItems (our own
  // verified data), not trusted directly from the model — one status can't
  // represent "payments confirmed, gallery unclear" as a single fact.
  if (featureItems.length > 0) {
    const featuresPoint = points.find((p) => p.id === "features")!;
    const allConfirmed = featureItems.every((f) => f.status === "confirmed");
    featuresPoint.status = allConfirmed ? "confirmed" : "unclear";
    featuresPoint.quote = featureItems[0].quote;
    featuresPoint.note = `${featureItems.length} feature${featureItems.length === 1 ? "" : "s"} mentioned — see the list below.`;
    featuresPoint.source = "ai";
    featuresPoint.quoteVerified = true;
    featuresPoint.demotedFromConfirmed = false;
    featuresPoint.highlightStart = featureItems[0].highlightStart;
    featuresPoint.highlightEnd = featureItems[0].highlightEnd;
  }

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

  const negativeStatements: VerifiedNegativeStatement[] = ai.negativeStatements
    .filter((n) => locateQuote(maskedText, n.quote))
    .map((n) => {
      const loc = locateQuote(originalText, n.quote);
      return {
        quote: n.quote,
        note: n.note,
        highlightStart: loc?.start ?? null,
        highlightEnd: loc?.end ?? null,
      };
    });

  const contradictions = ai.contradictions.filter(
    (c) => locateQuote(maskedText, c.quoteA) && locateQuote(maskedText, c.quoteB),
  );

  // A disagreement means NEITHER side can stay confirmed. Demote the
  // explicitly tagged point, and — belt and suspenders — any other point
  // whose own quote happens to be one of the two conflicting quotes.
  for (const c of contradictions) {
    const touchedPoints = points.filter(
      (p) =>
        p.id === c.relatedPointId ||
        (p.quote && (p.quote === c.quoteA || p.quote === c.quoteB)),
    );
    for (const point of touchedPoints) {
      if (point.status !== "confirmed") continue;
      point.status = "unclear";
      point.demotedFromConfirmed = true;
      point.note = `${point.note} Conflicts with another statement: "${c.quoteA}" vs "${c.quoteB}" — ${c.explanation}`;
    }
  }

  const questions = ensureClarifyingQuestions(
    ai.questions.filter((q) => q.text && q.text.trim().length > 0),
    vagueWords,
    featureItems,
  ).sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

  const expectations = ai.expectations.filter((e) =>
    locateQuote(maskedText, e.quote),
  );

  const otherNotes = buildCoverageNotes(originalText, {
    points,
    vagueWords,
    negativeStatements,
    contradictions,
    featureItems,
  });

  return {
    points,
    vagueWords,
    questions,
    expectations,
    contradictions,
    negativeStatements,
    featureItems,
    otherNotes,
    usedFallback: false,
    fallbackReason: null,
    noProjectRequestFound: false,
  };
}

// Every open-ended/vague item and every unresolved feature item must lead to
// a question the freelancer can actually ask — never just a flag with no
// follow-up. If the model already asked about it (its question text contains
// the same quote), don't add a redundant one; otherwise add a plain one here
// so the rule holds regardless of what the model remembered to do.
export function ensureClarifyingQuestions(
  questions: AiQuestion[],
  vagueWords: VerifiedVagueWord[],
  featureItems: VerifiedFeatureItem[],
): AiQuestion[] {
  const result = [...questions];
  const isCovered = (quote: string) => result.some((q) => q.text.includes(quote));
  let n = 0;

  for (const v of vagueWords) {
    if (isCovered(v.quote)) continue;
    result.push({
      id: `auto-vague-${n++}`,
      relatedPointId: null,
      text: `Can you clarify exactly what you mean by "${v.quote}"?`,
      priority: "medium",
      optionA: null,
      optionB: null,
      optionC: null,
    });
  }

  for (const f of featureItems) {
    if (f.status !== "unclear" || isCovered(f.quote)) continue;
    result.push({
      id: `auto-feature-${n++}`,
      relatedPointId: "features",
      text: `Can you confirm exactly what you mean by "${f.quote}"?`,
      priority: "medium",
      optionA: null,
      optionB: null,
      optionC: null,
    });
  }

  return result;
}
