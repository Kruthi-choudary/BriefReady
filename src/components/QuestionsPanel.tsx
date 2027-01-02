"use client";

import type { AiQuestion } from "@/lib/schema";
import { buildQuestionsText } from "@/lib/brief-text";
import CopyButton from "./CopyButton";

const PRIORITY_STYLE: Record<AiQuestion["priority"], string> = {
  high: "bg-emerald text-ivory",
  medium: "bg-gold-light text-emerald",
  low: "bg-sage text-emerald/70",
};

export default function QuestionsPanel({ questions }: { questions: AiQuestion[] }) {
  if (questions.length === 0) return null;

  return (
    <div className="rounded-2xl border border-gold/40 bg-ivory/70 p-6 shadow-[0_1px_2px_rgba(14,59,44,0.06),0_12px_32px_rgba(14,59,44,0.1),0_0_0_1px_rgba(184,145,47,0.05)] backdrop-blur-md">
      <div className="mb-4 flex items-center justify-between">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-[#6B4E16]">
          03 — Questions for the client
        </p>
        <CopyButton text={buildQuestionsText(questions)} label="Copy questions" />
      </div>
      <ol className="space-y-3">
        {questions.map((q) => (
          <li key={q.id} className="flex items-start gap-3">
            <span
              className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${PRIORITY_STYLE[q.priority]}`}
            >
              {q.priority}
            </span>
            <div>
              <p className="text-sm text-emerald">{q.text}</p>
              {(q.optionA || q.optionB || q.optionC) && (
                <ul className="mt-1.5 space-y-0.5">
                  {q.optionA && (
                    <li className="text-xs text-emerald/70">A) {q.optionA}</li>
                  )}
                  {q.optionB && (
                    <li className="text-xs text-emerald/70">B) {q.optionB}</li>
                  )}
                  {q.optionC && (
                    <li className="text-xs text-emerald/70">C) {q.optionC}</li>
                  )}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
