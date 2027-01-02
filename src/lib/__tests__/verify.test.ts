import { describe, it, expect } from "vitest";
import { verifyAnalysis } from "../verify";
import type { AiAnalysis } from "../schema";
import { TEMPLATE_POINT_IDS } from "../template";

function baseAnalysis(overrides: Partial<AiAnalysis["points"][number]>[] = []): AiAnalysis {
  const points = TEMPLATE_POINT_IDS.map((id) => ({
    id,
    status: "missing" as const,
    quote: null,
    note: "not mentioned",
  }));
  overrides.forEach((o, i) => Object.assign(points[i], o));
  return {
    points,
    vagueWords: [],
    questions: [],
    expectations: [],
    contradictions: [],
    negativeStatements: [],
    featureItems: [],
    isProjectRequest: true,
  };
}

describe("verifyAnalysis", () => {
  const original = `Hello, we run coaching classes and want a website before admissions open. Parents should see batch timings and other details. Maybe they can pay fees online also. Keep it simple but attractive.`;

  it("keeps a confirmed point whose quote is real", () => {
    const analysis = baseAnalysis([
      { status: "confirmed", quote: "Parents should see batch timings", note: "stated" },
    ]);
    const result = verifyAnalysis(analysis, original, original);
    expect(result.points[0].status).toBe("confirmed");
    expect(result.points[0].quoteVerified).toBe(true);
    expect(result.points[0].highlightStart).not.toBeNull();
  });

  it("discards a point whose quote does not exist in the message (hallucination guard)", () => {
    const analysis = baseAnalysis([
      { status: "confirmed", quote: "free domain for life", note: "invented" },
    ]);
    const result = verifyAnalysis(analysis, original, original);
    expect(result.points[0].status).toBe("missing");
    expect(result.points[0].quote).toBeNull();
    expect(result.points[0].quoteVerified).toBe(false);
  });

  it("demotes a confirmed point to unclear when the quote contains vague wording", () => {
    const analysis = baseAnalysis([
      { status: "confirmed", quote: "Maybe they can pay fees online also", note: "stated" },
    ]);
    const result = verifyAnalysis(analysis, original, original);
    expect(result.points[0].status).toBe("unclear");
    expect(result.points[0].demotedFromConfirmed).toBe(true);
  });

  it("drops a vague-word entry whose quote is not actually in the message", () => {
    const analysis = baseAnalysis();
    analysis.vagueWords.push({ quote: "not really present", reason: "made up" });
    const result = verifyAnalysis(analysis, original, original);
    expect(result.vagueWords).toHaveLength(0);
  });

  it("keeps a vague-word entry whose quote is real", () => {
    const analysis = baseAnalysis();
    analysis.vagueWords.push({ quote: "simple but attractive", reason: "subjective" });
    const result = verifyAnalysis(analysis, original, original);
    expect(result.vagueWords).toHaveLength(1);
    expect(result.vagueWords[0].highlightStart).not.toBeNull();
  });

  it("verifies quotes against the masked text actually sent to the model", () => {
    const masked = original.replace("Maybe they can pay fees online also", "[redacted]");
    const analysis = baseAnalysis([
      { status: "confirmed", quote: "[redacted]", note: "masked span" },
    ]);
    const result = verifyAnalysis(analysis, masked, original);
    expect(result.points[0].quoteVerified).toBe(true);
    // Not findable in the original (it was masked out), so no highlight offset.
    expect(result.points[0].highlightStart).toBeNull();
  });

  // --- Negative statements ("never drop negative statements") ---

  it("keeps a negative statement whose quote is real, as a Not included item", () => {
    const text = `We want a booking system. We don't want a blog on the site.`;
    const analysis = baseAnalysis();
    analysis.negativeStatements.push({
      quote: "We don't want a blog on the site.",
      note: "Blog is explicitly excluded.",
    });
    const result = verifyAnalysis(analysis, text, text);
    expect(result.negativeStatements).toHaveLength(1);
    expect(result.negativeStatements[0].quote).toBe("We don't want a blog on the site.");
    expect(result.negativeStatements[0].highlightStart).not.toBeNull();
  });

  it("discards a negative statement whose quote is invented", () => {
    const text = `We want a booking system.`;
    const analysis = baseAnalysis();
    analysis.negativeStatements.push({
      quote: "We don't want a mobile app.",
      note: "invented",
    });
    const result = verifyAnalysis(analysis, text, text);
    expect(result.negativeStatements).toHaveLength(0);
  });

  // --- Contradiction vs. a requested feature demotes that point ---

  it("demotes a confirmed point to unclear when it contradicts a negative statement", () => {
    const text = `We don't want a contact form. Visitors should be able to email us directly from the site.`;
    const analysis = baseAnalysis([
      {},
      {},
      {
        status: "confirmed",
        quote: "Visitors should be able to email us directly from the site.",
        note: "Contact method requested.",
      },
    ]);
    analysis.negativeStatements.push({
      quote: "We don't want a contact form.",
      note: "No contact form wanted.",
    });
    analysis.contradictions.push({
      quoteA: "We don't want a contact form.",
      quoteB: "Visitors should be able to email us directly from the site.",
      explanation: "A contact method is requested right after ruling one out.",
      relatedPointId: "features",
    });
    const result = verifyAnalysis(analysis, text, text);
    const featurePoint = result.points.find((p) => p.id === "features")!;
    expect(featurePoint.status).toBe("unclear");
    expect(featurePoint.demotedFromConfirmed).toBe(true);
    expect(result.contradictions).toHaveLength(1);
  });

  it("drops a contradiction whose quotes aren't both verifiable", () => {
    const text = `We want a booking system.`;
    const analysis = baseAnalysis();
    analysis.contradictions.push({
      quoteA: "invented quote one",
      quoteB: "invented quote two",
      explanation: "made up",
      relatedPointId: null,
    });
    const result = verifyAnalysis(analysis, text, text);
    expect(result.contradictions).toHaveLength(0);
  });

  // --- Questions sorted high -> medium -> low ---

  it("sorts questions by priority regardless of input order", () => {
    const text = `We want a website.`;
    const analysis = baseAnalysis();
    analysis.questions.push(
      { id: "1", relatedPointId: null, text: "low one", priority: "low", optionA: null, optionB: null, optionC: null },
      { id: "2", relatedPointId: null, text: "high one", priority: "high", optionA: null, optionB: null, optionC: null },
      { id: "3", relatedPointId: null, text: "medium one", priority: "medium", optionA: null, optionB: null, optionC: null },
    );
    const result = verifyAnalysis(analysis, text, text);
    expect(result.questions.map((q) => q.priority)).toEqual(["high", "medium", "low"]);
  });

  // --- Coverage: every sentence is quoted somewhere, or surfaced as a note ---

  it("surfaces a sentence under otherNotes when nothing quotes it", () => {
    const text = `We want a website. My cousin built our last one and it broke constantly.`;
    const analysis = baseAnalysis([
      { status: "confirmed", quote: "We want a website.", note: "stated" },
    ]);
    const result = verifyAnalysis(analysis, text, text);
    expect(result.otherNotes).toContain(
      "My cousin built our last one and it broke constantly.",
    );
  });

  it("does not surface a sentence under otherNotes once something quotes it", () => {
    const text = `We want a website. Parents should see batch timings.`;
    const analysis = baseAnalysis([
      { status: "confirmed", quote: "We want a website.", note: "stated" },
      { status: "confirmed", quote: "Parents should see batch timings.", note: "stated" },
    ]);
    const result = verifyAnalysis(analysis, text, text);
    expect(result.otherNotes).toHaveLength(0);
  });

  it("covers a sentence via a negative statement or contradiction quote too", () => {
    const text = `We want a booking system. We don't want a blog on the site.`;
    const analysis = baseAnalysis([
      { status: "confirmed", quote: "We want a booking system.", note: "stated" },
    ]);
    analysis.negativeStatements.push({
      quote: "We don't want a blog on the site.",
      note: "Blog excluded.",
    });
    const result = verifyAnalysis(analysis, text, text);
    expect(result.otherNotes).toHaveLength(0);
  });

  // --- Feature items: every feature gets its own item, point status derived ---

  it("splits a mixed statement: the clear part confirmed, the vague part its own unclear feature", () => {
    const text = `Parents should see batch timings and other details.`;
    const analysis = baseAnalysis();
    analysis.featureItems.push(
      { quote: "batch timings", status: "confirmed", note: "Show batch timings" },
      { quote: "other details", status: "unclear", note: "Unspecified additional details" },
    );
    const result = verifyAnalysis(analysis, text, text);
    expect(result.featureItems).toHaveLength(2);
    expect(result.featureItems[0].status).toBe("confirmed");
    expect(result.featureItems[1].status).toBe("unclear");
    // Aggregate checklist point reflects the mix: not all confirmed -> unclear.
    const featuresPoint = result.points.find((p) => p.id === "features")!;
    expect(featuresPoint.status).toBe("unclear");
  });

  it("marks the features point confirmed only when every feature item is confirmed", () => {
    const text = `We need online payments and a photo gallery.`;
    const analysis = baseAnalysis();
    analysis.featureItems.push(
      { quote: "online payments", status: "confirmed", note: "Online payments" },
      { quote: "photo gallery", status: "confirmed", note: "Photo gallery" },
    );
    const result = verifyAnalysis(analysis, text, text);
    const featuresPoint = result.points.find((p) => p.id === "features")!;
    expect(featuresPoint.status).toBe("confirmed");
  });

  it("demotes a confirmed feature item that contains vague wording", () => {
    const text = `We want a booking form, maybe also a chat widget.`;
    const analysis = baseAnalysis();
    analysis.featureItems.push({
      quote: "maybe also a chat widget",
      status: "confirmed",
      note: "Chat widget",
    });
    const result = verifyAnalysis(analysis, text, text);
    expect(result.featureItems[0].status).toBe("unclear");
  });

  it("discards a feature item whose quote is invented", () => {
    const text = `We need a booking form.`;
    const analysis = baseAnalysis();
    analysis.featureItems.push({
      quote: "a members-only area",
      status: "confirmed",
      note: "invented",
    });
    const result = verifyAnalysis(analysis, text, text);
    expect(result.featureItems).toHaveLength(0);
  });

  // --- A sentence that's just contact details is never a website feature ---

  it("discards the features point when its quote is only the client's own contact details", () => {
    const text = `We run a bakery. Call [phone hidden] or mail [email hidden].`;
    const analysis = baseAnalysis([
      {},
      {},
      {
        status: "confirmed",
        quote: "Call [phone hidden] or mail [email hidden].",
        note: "Contact details",
      },
    ]);
    const result = verifyAnalysis(analysis, text, text);
    const featuresPoint = result.points.find((p) => p.id === "features")!;
    expect(featuresPoint.status).toBe("missing");
    expect(featuresPoint.quote).toBeNull();
  });

  it("filters a contact-detail-only featureItem but keeps a real feature in the same response", () => {
    const text = `We want a photo gallery. Call [phone hidden] or mail [email hidden].`;
    const analysis = baseAnalysis();
    analysis.featureItems.push(
      { quote: "a photo gallery", status: "confirmed", note: "Photo gallery" },
      {
        quote: "Call [phone hidden] or mail [email hidden].",
        status: "confirmed",
        note: "Contact details",
      },
    );
    const result = verifyAnalysis(analysis, text, text);
    expect(result.featureItems).toHaveLength(1);
    expect(result.featureItems[0].quote).toBe("a photo gallery");
  });

  it("keeps a real feature request even when it mentions contact details", () => {
    const text = `Add a contact form so visitors can email [email hidden] from the site.`;
    const analysis = baseAnalysis();
    analysis.featureItems.push({
      quote: "Add a contact form so visitors can email [email hidden] from the site.",
      status: "confirmed",
      note: "Contact form",
    });
    const result = verifyAnalysis(analysis, text, text);
    expect(result.featureItems).toHaveLength(1);
  });

  it("surfaces the discarded contact-detail sentence under otherNotes instead of losing it", () => {
    const text = `We want a photo gallery. Call [phone hidden] or mail [email hidden].`;
    const analysis = baseAnalysis();
    analysis.featureItems.push(
      { quote: "a photo gallery", status: "confirmed", note: "Photo gallery" },
      {
        quote: "Call [phone hidden] or mail [email hidden].",
        status: "confirmed",
        note: "Contact details",
      },
    );
    const result = verifyAnalysis(analysis, text, text);
    expect(result.otherNotes).toContain("Call [phone hidden] or mail [email hidden].");
  });
});
