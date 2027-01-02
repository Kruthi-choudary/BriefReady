import type { AiQuestion, AnalyzeResult, VerifiedPoint } from "./schema";
import { findVaguePhrases } from "./vague-words";
import { locateQuote } from "./quotes";
import { splitSentences } from "./sentences";
import { TEMPLATE_POINTS, TemplatePointId, templatePoint } from "./template";
import { buildCoverageNotes } from "./coverage";
import { buildNoProjectResult } from "./no-project-result";
import { ensureClarifyingQuestions } from "./verify";
import { isContactDetailOnly } from "./mask";

// Used only when the AI call fails. Deliberately conservative: a keyword hit
// is never enough to call something "Confirmed" — at best it becomes
// "Unclear" so the freelancer knows to check it, never a presented fact.
const KEYWORDS: Record<TemplatePointId, string[]> = {
  deliverable: [
    "website",
    "site",
    "app",
    "application",
    "platform",
    "build",
    "create",
    "develop",
    "design",
    "need",
    "want",
    "looking for",
    "project",
  ],
  pages: ["pages", "sections", "screens", "page"],
  features: ["feature", "form", "payment", "pay", "gallery", "booking", "login", "search", "chat", "cart"],
  written_content: ["write", "copy", "text", "content"],
  visual_style: ["style", "look", "design", "brand", "colour", "color", "theme", "attractive", "simple"],
  deadline: ["before", "deadline", "by ", "launch", "open", "start date", "admission"],
  budget: ["budget", "price", "cost", "rs.", "rs ", "₹", "$", "rupees", "afford"],
  review_rounds: ["revision", "feedback", "review round", "change request"],
  hosting_domain: ["hosting", "domain", "host", "maintenance", "server"],
  definition_of_done: ["done", "finished", "complete", "delivered", "final"],
  approver: ["approve", "approval", "sign off", "sign-off", "accept"],
};

// A focused, high-confidence set used ONLY to decide "is this a project
// request at all" — deliberately narrower than KEYWORDS.deliverable above.
// That broader list is fine to be loose (a weak hit there just makes one
// point "unclear", reviewed by a human either way), but this gate decides
// whether to show a brief at all, so it needs real, low-ambiguity nouns for
// "a thing to be built on the web" rather than generic verbs like
// "need"/"want"/"create" or words like "project" that show up in plenty of
// sentences that aren't new project requests.
const PROJECT_SIGNAL_WORDS = [
  "website",
  "web site",
  "webpage",
  "web page",
  "landing page",
  "site",
  "app",
  "application",
  "platform",
  "portal",
  "online store",
  "storefront",
  "system",
  "software",
  "build",
  "develop",
];

function hasProjectSignal(text: string): boolean {
  const lower = text.toLowerCase();
  return PROJECT_SIGNAL_WORDS.some((w) => lower.includes(w));
}

// Generic negation cues — not tied to any specific example wording.
const NEGATION_PATTERNS: RegExp[] = [
  /\bno\b/i,
  /\bdon'?t\b/i,
  /\bwithout\b/i,
  /\bnever\b/i,
  /\bavoid\b/i,
  /\bnot\s+\w+(\s+\w+){0,2}\s+(want|need|include|required|necessary|interested)\b/i,
];

function findNegativeStatements(sentences: string[]) {
  return sentences.filter((s) => NEGATION_PATTERNS.some((re) => re.test(s)));
}

export function runFallback(originalText: string): AnalyzeResult {
  const sentences = splitSentences(originalText);

  const points: VerifiedPoint[] = TEMPLATE_POINTS.map((tp) => {
    const keywords = KEYWORDS[tp.id];
    const hitSentence = sentences.find((s) => {
      // A sentence that's purely the client's own contact details isn't a
      // website feature, even if it happens to contain a feature keyword.
      if (tp.id === "features" && isContactDetailOnly(s)) return false;
      const sLower = s.toLowerCase();
      return keywords.some((k) => sLower.includes(k));
    });

    if (!hitSentence) {
      return {
        id: tp.id,
        status: "missing",
        quote: null,
        note: "No matching keywords found in fallback mode.",
        source: "fallback",
        quoteVerified: false,
        demotedFromConfirmed: false,
        highlightStart: null,
        highlightEnd: null,
      };
    }

    const loc = locateQuote(originalText, hitSentence);
    return {
      id: tp.id,
      status: "unclear",
      quote: hitSentence,
      note: "Found by simple keyword matching while the AI model was unavailable. Please confirm by hand.",
      source: "fallback",
      quoteVerified: true,
      demotedFromConfirmed: false,
      highlightStart: loc?.start ?? null,
      highlightEnd: loc?.end ?? null,
    };
  });

  // No high-confidence "thing to be built" noun anywhere in the message —
  // the deterministic signal we have without an AI call says there's
  // nothing here to build a brief from. Coarser than the AI path's real
  // semantic judgment, but it's an honest, non-fabricating fallback.
  if (!hasProjectSignal(originalText)) {
    return buildNoProjectResult({
      usedFallback: true,
      fallbackReason: "The AI model was unavailable.",
    });
  }

  const vagueMatches = findVaguePhrases(originalText);
  const seen = new Set<string>();
  const vagueWords = vagueMatches
    .filter((m) => {
      const key = m.phrase.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((m) => ({
      quote: m.phrase,
      reason: "Hedge or vague wording that can be read more than one way.",
      highlightStart: m.index,
      highlightEnd: m.index + m.length,
    }));

  const negativeStatements = findNegativeStatements(sentences).map((s) => {
    const loc = locateQuote(originalText, s);
    return {
      quote: s,
      note: "Detected a negation in fallback mode — confirm this is really excluded.",
      highlightStart: loc?.start ?? null,
      highlightEnd: loc?.end ?? null,
    };
  });

  const baseQuestions: AiQuestion[] = points
    .filter((p) => p.status !== "confirmed")
    .map((p, i) => {
      const tp = templatePoint(p.id);
      return {
        id: `fallback-${i}`,
        relatedPointId: p.id,
        text: `Can you confirm: ${tp.label.toLowerCase()}?`,
        priority: p.status === "missing" ? "high" : "medium",
        optionA: null,
        optionB: null,
        optionC: null,
      } as AiQuestion;
    });
  const questions = ensureClarifyingQuestions(baseQuestions, vagueWords, []).sort(
    priorityOrder,
  );

  const otherNotes = buildCoverageNotes(originalText, {
    points,
    vagueWords,
    negativeStatements,
    contradictions: [],
  });

  return {
    points,
    vagueWords,
    questions,
    expectations: [],
    contradictions: [],
    negativeStatements,
    featureItems: [],
    otherNotes,
    usedFallback: true,
    fallbackReason: null,
    noProjectRequestFound: false,
  };
}

const PRIORITY_RANK: Record<AiQuestion["priority"], number> = { high: 0, medium: 1, low: 2 };
function priorityOrder(a: AiQuestion, b: AiQuestion): number {
  return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
}
