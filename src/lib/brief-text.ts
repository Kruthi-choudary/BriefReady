import type { AiQuestion, VerifiedFeatureItem, VerifiedNegativeStatement, VerifiedPoint } from "./schema";
import { templatePoint } from "./template";

const STATUS_LABEL: Record<VerifiedPoint["status"], string> = {
  confirmed: "Confirmed",
  unclear: "Unclear",
  missing: "To be confirmed",
};

// Deliberately never takes the price guide — that stays private to the
// freelancer and must never end up in anything copied to the client.
export function buildBriefText(
  points: VerifiedPoint[],
  featureItems: VerifiedFeatureItem[] = [],
  negativeStatements: VerifiedNegativeStatement[] = [],
): string {
  const lines = ["BRIEFREADY — DRAFT BRIEF", ""];
  for (const p of points) {
    const tp = templatePoint(p.id);
    lines.push(`${tp.label} — ${STATUS_LABEL[p.status]}`);
    if (p.id === "features" && featureItems.length > 0) {
      for (const f of featureItems) {
        lines.push(`  - [${f.status === "confirmed" ? "Confirmed" : "Unclear"}] ${f.note}`);
        lines.push(`    "${f.quote}"`);
      }
    } else {
      if (p.quote) lines.push(`  "${p.quote}"`);
    }
    if (p.source === "user") lines.push(`  (Added by you)`);
    if (p.note) lines.push(`  Note: ${p.note}`);
    lines.push("");
  }

  if (negativeStatements.length > 0) {
    lines.push("NOT INCLUDED", "");
    for (const n of negativeStatements) {
      lines.push(`  "${n.quote}"`);
      lines.push(`  ${n.note}`);
      lines.push("");
    }
  }

  return lines.join("\n").trim();
}

export function buildQuestionsText(questions: AiQuestion[]): string {
  const lines = ["BRIEFREADY — QUESTIONS FOR THE CLIENT", ""];
  questions.forEach((q, i) => {
    lines.push(`${i + 1}. [${q.priority.toUpperCase()}] ${q.text}`);
    if (q.optionA || q.optionB || q.optionC) {
      if (q.optionA) lines.push(`   A) ${q.optionA}`);
      if (q.optionB) lines.push(`   B) ${q.optionB}`);
      if (q.optionC) lines.push(`   C) ${q.optionC}`);
    }
  });
  return lines.join("\n").trim();
}
