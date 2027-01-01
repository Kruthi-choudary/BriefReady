import type { AiQuestion, VerifiedPoint } from "./schema";
import { templatePoint } from "./template";

const STATUS_LABEL: Record<VerifiedPoint["status"], string> = {
  confirmed: "Confirmed",
  unclear: "Unclear",
  missing: "To be confirmed",
};

export function buildBriefText(points: VerifiedPoint[]): string {
  const lines = ["BRIEFREADY — DRAFT BRIEF", ""];
  for (const p of points) {
    const tp = templatePoint(p.id);
    lines.push(`${tp.label} — ${STATUS_LABEL[p.status]}`);
    if (p.quote) lines.push(`  "${p.quote}"`);
    if (p.source === "user") lines.push(`  (Added by you)`);
    if (p.note) lines.push(`  Note: ${p.note}`);
    lines.push("");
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
