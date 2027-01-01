import type { AiQuestion, AnalyzeResult, VerifiedPoint } from "./schema";
import { findVaguePhrases } from "./vague-words";
import { locateQuote } from "./quotes";
import { TEMPLATE_POINTS, TemplatePointId, templatePoint } from "./template";

// Used only when the AI call fails. Deliberately conservative: a keyword hit
// is never enough to call something "Confirmed" — at best it becomes
// "Unclear" so the freelancer knows to check it, never a presented fact.
const KEYWORDS: Record<TemplatePointId, string[]> = {
  deliverable_type: ["website", "site", "app", "store", "page", "portal", "platform"],
  deliverable_scope: ["pages", "sections", "screens", "page"],
  feature_list: ["feature", "form", "payment", "pay", "gallery", "booking", "login", "search", "chat", "cart"],
  feature_content_mgmt: ["update", "edit myself", "cms", "manage content", "change later"],
  constraint_budget: ["budget", "price", "cost", "rs.", "rs ", "₹", "$", "rupees", "afford"],
  constraint_style: ["style", "look", "design", "brand", "colour", "color", "theme", "attractive", "simple"],
  date_launch: ["before", "deadline", "by ", "launch", "open", "start date", "admission"],
  date_feedback: ["revision", "feedback", "review round", "change request"],
  resp_content: ["photo", "photos", "image", "images", "text", "content", "logo"],
  resp_hosting: ["hosting", "domain", "host", "maintenance", "server"],
};

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function runFallback(originalText: string): AnalyzeResult {
  const sentences = splitSentences(originalText);

  const points: VerifiedPoint[] = TEMPLATE_POINTS.map((tp) => {
    const keywords = KEYWORDS[tp.id];
    const hitSentence = sentences.find((s) => {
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

  const questions: AiQuestion[] = points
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
      };
    });

  return {
    points,
    vagueWords,
    questions,
    expectations: [],
    contradictions: [],
    usedFallback: true,
    fallbackReason: null,
  };
}
