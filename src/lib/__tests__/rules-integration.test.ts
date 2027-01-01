import { describe, it, expect } from "vitest";
import { verifyAnalysis } from "../verify";
import { computeDetailScore, isReadyToQuote, readyToQuoteBlockers } from "../score";
import { buildBriefText } from "../brief-text";
import type { AiAnalysis } from "../schema";
import { TEMPLATE_POINT_IDS } from "../template";

// Three genuinely different client requests (coaching classes, an online
// store, a solo consultant) proving none of the rules below are keyed to any
// one example's wording — they operate on quote-verification and generic
// negation/contradiction patterns only.

function emptyPoints() {
  return TEMPLATE_POINT_IDS.map((id) => ({
    id,
    status: "missing" as const,
    quote: null,
    note: "not mentioned",
  }));
}

describe("rule: every feature gets its own item, mixed statements split, tentative ones unclear", () => {
  it("coaching classes: 'batch timings and other details' splits into confirmed + unclear", () => {
    const text = `Parents should see batch timings and other details. Maybe we can add a fee calculator later.`;
    const analysis: AiAnalysis = {
      isProjectRequest: true,
      points: emptyPoints(),
      vagueWords: [{ quote: "other details", reason: "unspecified" }],
      negativeStatements: [],
      contradictions: [],
      expectations: [],
      questions: [],
      featureItems: [
        { quote: "batch timings", status: "confirmed", note: "Display batch timings" },
        { quote: "other details", status: "unclear", note: "Unspecified extra details" },
        { quote: "Maybe we can add a fee calculator later", status: "unclear", note: "Tentative fee calculator" },
      ],
    };
    const result = verifyAnalysis(analysis, text, text);
    expect(result.featureItems.map((f) => f.status)).toEqual(["confirmed", "unclear", "unclear"]);
    expect(result.points.find((p) => p.id === "features")!.status).toBe("unclear");
  });

  it("online store: distinct features (cart, reviews, wishlist) each get their own confirmed/unclear item", () => {
    const text = `We need a shopping cart and customer reviews. Possibly a wishlist feature too.`;
    const analysis: AiAnalysis = {
      isProjectRequest: true,
      points: emptyPoints(),
      vagueWords: [],
      negativeStatements: [],
      contradictions: [],
      expectations: [],
      questions: [],
      featureItems: [
        { quote: "a shopping cart", status: "confirmed", note: "Shopping cart" },
        { quote: "customer reviews", status: "confirmed", note: "Customer reviews" },
        { quote: "Possibly a wishlist feature", status: "unclear", note: "Tentative wishlist" },
      ],
    };
    const result = verifyAnalysis(analysis, text, text);
    expect(result.featureItems).toHaveLength(3);
    expect(result.featureItems[2].status).toBe("unclear");
    // Mixed confirmed+unclear -> aggregate point is unclear, never confirmed.
    expect(result.points.find((p) => p.id === "features")!.status).toBe("unclear");
  });

  it("solo consultant: a single clearly-stated feature keeps the point confirmed", () => {
    const text = `I just need a contact form on the site.`;
    const analysis: AiAnalysis = {
      isProjectRequest: true,
      points: emptyPoints(),
      vagueWords: [],
      negativeStatements: [],
      contradictions: [],
      expectations: [],
      questions: [],
      featureItems: [{ quote: "a contact form", status: "confirmed", note: "Contact form" }],
    };
    const result = verifyAnalysis(analysis, text, text);
    expect(result.points.find((p) => p.id === "features")!.status).toBe("confirmed");
  });
});

describe("rule: negative statements are never dropped", () => {
  it("coaching classes: 'don't want a blog' is kept under Not included", () => {
    const text = `We want a website. We don't want a blog section.`;
    const analysis: AiAnalysis = {
      isProjectRequest: true,
      points: emptyPoints(),
      vagueWords: [],
      negativeStatements: [{ quote: "We don't want a blog section.", note: "Blog excluded" }],
      contradictions: [],
      expectations: [],
      questions: [],
      featureItems: [],
    };
    const result = verifyAnalysis(analysis, text, text);
    expect(result.negativeStatements).toHaveLength(1);
  });

  it("online store: 'no cash on delivery' is kept under Not included", () => {
    const text = `We sell handmade candles. No cash on delivery, please.`;
    const analysis: AiAnalysis = {
      isProjectRequest: true,
      points: emptyPoints(),
      vagueWords: [],
      negativeStatements: [{ quote: "No cash on delivery, please.", note: "COD excluded" }],
      contradictions: [],
      expectations: [],
      questions: [],
      featureItems: [],
    };
    const result = verifyAnalysis(analysis, text, text);
    expect(result.negativeStatements[0].quote).toBe("No cash on delivery, please.");
  });

  it("solo consultant: 'not interested in social media icons' is kept", () => {
    const text = `Keep it minimal. Not interested in social media icons on every page.`;
    const analysis: AiAnalysis = {
      isProjectRequest: true,
      points: emptyPoints(),
      vagueWords: [{ quote: "minimal", reason: "subjective" }],
      negativeStatements: [
        { quote: "Not interested in social media icons on every page.", note: "No social icons" },
      ],
      contradictions: [],
      expectations: [],
      questions: [],
      featureItems: [],
    };
    const result = verifyAnalysis(analysis, text, text);
    expect(result.negativeStatements).toHaveLength(1);
  });
});

describe("rule: a negation clashing with a request becomes one Unclear item, neither side confirmed", () => {
  it("coaching classes: no contact form vs. visitors should email directly", () => {
    const text = `We don't want a contact form. Visitors should be able to email us directly.`;
    const analysis: AiAnalysis = {
      isProjectRequest: true,
      points: emptyPoints().map((p) =>
        p.id === "features"
          ? { ...p, status: "confirmed" as const, quote: "Visitors should be able to email us directly.", note: "Email contact" }
          : p,
      ),
      vagueWords: [],
      negativeStatements: [{ quote: "We don't want a contact form.", note: "No contact form" }],
      contradictions: [
        {
          quoteA: "We don't want a contact form.",
          quoteB: "Visitors should be able to email us directly.",
          explanation: "A contact method is requested right after ruling one out.",
          relatedPointId: "features",
        },
      ],
      expectations: [],
      questions: [
        {
          id: "q1",
          relatedPointId: "features",
          text: "Which do you want: a simple email link, or no contact option at all?",
          priority: "high",
          optionA: "Simple email link",
          optionB: "No contact option",
          optionC: null,
        },
      ],
      featureItems: [],
    };
    const result = verifyAnalysis(analysis, text, text);
    const featuresPoint = result.points.find((p) => p.id === "features")!;
    expect(featuresPoint.status).toBe("unclear");
    expect(featuresPoint.demotedFromConfirmed).toBe(true);
    expect(result.contradictions).toHaveLength(1);
    expect(result.questions[0].optionA).toBe("Simple email link");
  });

  it("online store: no returns vs. a 30-day return policy mentioned elsewhere", () => {
    const text = `No returns accepted. Actually we do offer a 30-day return policy for unopened items.`;
    const analysis: AiAnalysis = {
      isProjectRequest: true,
      points: emptyPoints().map((p) =>
        p.id === "definition_of_done"
          ? { ...p, status: "confirmed" as const, quote: "we do offer a 30-day return policy for unopened items", note: "Returns policy" }
          : p,
      ),
      vagueWords: [],
      negativeStatements: [{ quote: "No returns accepted.", note: "No returns" }],
      contradictions: [
        {
          quoteA: "No returns accepted.",
          quoteB: "we do offer a 30-day return policy for unopened items",
          explanation: "Direct contradiction on return policy.",
          relatedPointId: "definition_of_done",
        },
      ],
      expectations: [],
      questions: [],
      featureItems: [],
    };
    const result = verifyAnalysis(analysis, text, text);
    expect(result.points.find((p) => p.id === "definition_of_done")!.status).toBe("unclear");
  });

  it("solo consultant: drops a contradiction whose quotes cannot be verified in this very different text", () => {
    const text = `I want a portfolio site with three projects.`;
    const analysis: AiAnalysis = {
      isProjectRequest: true,
      points: emptyPoints(),
      vagueWords: [],
      negativeStatements: [],
      contradictions: [
        { quoteA: "invented A", quoteB: "invented B", explanation: "made up", relatedPointId: null },
      ],
      expectations: [],
      questions: [],
      featureItems: [],
    };
    const result = verifyAnalysis(analysis, text, text);
    expect(result.contradictions).toHaveLength(0);
  });
});

describe("rule: questions sorted high -> medium -> low, across different requests", () => {
  const cases = [
    { domain: "coaching classes", text: "We want a website." },
    { domain: "online store", text: "We sell candles online." },
    { domain: "solo consultant", text: "I need a simple portfolio." },
  ];

  for (const { domain, text } of cases) {
    it(`${domain}: out-of-order priorities come back sorted`, () => {
      const analysis: AiAnalysis = {
        isProjectRequest: true,
        points: emptyPoints(),
        vagueWords: [],
        negativeStatements: [],
        contradictions: [],
        expectations: [],
        featureItems: [],
        questions: [
          { id: "1", relatedPointId: null, text: "low q", priority: "low", optionA: null, optionB: null, optionC: null },
          { id: "2", relatedPointId: null, text: "high q", priority: "high", optionA: null, optionB: null, optionC: null },
          { id: "3", relatedPointId: null, text: "medium q", priority: "medium", optionA: null, optionB: null, optionC: null },
        ],
      };
      const result = verifyAnalysis(analysis, text, text);
      expect(result.questions.map((q) => q.priority)).toEqual(["high", "medium", "low"]);
    });
  }
});

describe("rule: every sentence is covered by a quote or surfaced as a note, across different requests", () => {
  it("coaching classes: an unrelated aside is surfaced, not lost", () => {
    const text = `We want a website. My brother tried building one himself but gave up.`;
    const analysis: AiAnalysis = {
      isProjectRequest: true,
      points: emptyPoints().map((p) =>
        p.id === "pages" ? { ...p, status: "confirmed" as const, quote: "We want a website.", note: "Website" } : p,
      ),
      vagueWords: [],
      negativeStatements: [],
      contradictions: [],
      expectations: [],
      questions: [],
      featureItems: [],
    };
    const result = verifyAnalysis(analysis, text, text);
    expect(result.otherNotes).toContain("My brother tried building one himself but gave up.");
  });

  it("online store: a shipping-region aside is surfaced when nothing else quotes it", () => {
    const text = `We sell candles. We only ship within the country for now.`;
    const analysis: AiAnalysis = {
      isProjectRequest: true,
      points: emptyPoints().map((p) =>
        p.id === "pages" ? { ...p, status: "confirmed" as const, quote: "We sell candles.", note: "Store" } : p,
      ),
      vagueWords: [],
      negativeStatements: [],
      contradictions: [],
      expectations: [],
      questions: [],
      featureItems: [],
    };
    const result = verifyAnalysis(analysis, text, text);
    expect(result.otherNotes).toContain("We only ship within the country for now.");
  });

  it("solo consultant: nothing is lost when every sentence is already quoted", () => {
    const text = `I need a portfolio site. It should list three projects.`;
    const analysis: AiAnalysis = {
      isProjectRequest: true,
      points: emptyPoints().map((p, i) =>
        i < 2 ? { ...p, status: "confirmed" as const, quote: i === 0 ? "I need a portfolio site." : "It should list three projects.", note: "x" } : p,
      ),
      vagueWords: [],
      negativeStatements: [],
      contradictions: [],
      expectations: [],
      questions: [],
      featureItems: [],
    };
    const result = verifyAnalysis(analysis, text, text);
    expect(result.otherNotes).toHaveLength(0);
  });
});

describe("rule: detail score and ready-to-quote meter, across different requests", () => {
  it("coaching classes: partial completion scores accordingly and blocks quoting", () => {
    const points = emptyPoints().map((p, i) => ({
      ...p,
      status: i < 3 ? ("confirmed" as const) : i < 6 ? ("unclear" as const) : ("missing" as const),
      quote: i < 6 ? "x" : null,
      source: "ai" as const,
      quoteVerified: i < 6,
      demotedFromConfirmed: false,
      highlightStart: null,
      highlightEnd: null,
    }));
    const score = computeDetailScore(points);
    expect(score.confirmed).toBe(3);
    expect(score.unclear).toBe(3);
    expect(score.missing).toBe(emptyPoints().length - 6);
    expect(isReadyToQuote(points)).toBe(false);
  });

  it("online store: all gating points confirmed is ready regardless of the rest", () => {
    const gating = new Set(["deliverable", "pages", "features", "deadline", "definition_of_done"]);
    const points = emptyPoints().map((p) => ({
      ...p,
      status: gating.has(p.id) ? ("confirmed" as const) : ("missing" as const),
      quote: gating.has(p.id) ? "x" : null,
      source: "ai" as const,
      quoteVerified: gating.has(p.id),
      demotedFromConfirmed: false,
      highlightStart: null,
      highlightEnd: null,
    }));
    expect(isReadyToQuote(points)).toBe(true);
    expect(readyToQuoteBlockers(points)).toHaveLength(0);
  });

  it("solo consultant: missing a single gating point still blocks quoting", () => {
    const gating = ["deliverable", "pages", "features", "deadline", "definition_of_done"];
    const points = emptyPoints().map((p) => ({
      ...p,
      status: gating.includes(p.id) && p.id !== "deadline" ? ("confirmed" as const) : ("missing" as const),
      quote: gating.includes(p.id) && p.id !== "deadline" ? "x" : null,
      source: "ai" as const,
      quoteVerified: gating.includes(p.id) && p.id !== "deadline",
      demotedFromConfirmed: false,
      highlightStart: null,
      highlightEnd: null,
    }));
    const blockers = readyToQuoteBlockers(points);
    expect(blockers.map((b) => b.id)).toContain("deadline");
    expect(isReadyToQuote(points)).toBe(false);
  });
});

describe("rule: price guide never appears in the copied brief, across different requests", () => {
  for (const domain of ["coaching classes", "online store", "solo consultant"]) {
    it(`${domain}: buildBriefText has no rate/hours/price-guide language`, () => {
      const points = emptyPoints().map((p) => ({
        ...p,
        quote: null,
        source: "ai" as const,
        quoteVerified: false,
        demotedFromConfirmed: false,
        highlightStart: null,
        highlightEnd: null,
      }));
      const text = buildBriefText(points, [], []);
      expect(text.toLowerCase()).not.toMatch(/hourly|rate|suggestion only/);
    });
  }
});
