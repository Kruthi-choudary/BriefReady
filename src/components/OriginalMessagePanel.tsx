"use client";

import { useMemo } from "react";
import type { VerifiedNegativeStatement, VerifiedVagueWord } from "@/lib/schema";

interface Range {
  start: number;
  end: number;
}

type Kind = "none" | "vague" | "excluded" | "active";

function buildSegments(
  text: string,
  vagueWords: VerifiedVagueWord[],
  negativeStatements: VerifiedNegativeStatement[],
  active: Range | null,
) {
  const kinds: Kind[] = new Array(text.length).fill("none");

  for (const v of vagueWords) {
    if (v.highlightStart == null || v.highlightEnd == null) continue;
    for (let i = v.highlightStart; i < v.highlightEnd; i++) kinds[i] = "vague";
  }
  for (const n of negativeStatements) {
    if (n.highlightStart == null || n.highlightEnd == null) continue;
    for (let i = n.highlightStart; i < n.highlightEnd; i++) kinds[i] = "excluded";
  }
  if (active) {
    for (let i = active.start; i < active.end; i++) kinds[i] = "active";
  }

  const segments: { text: string; kind: Kind }[] = [];
  let runStart = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || kinds[i] !== kinds[runStart]) {
      segments.push({ text: text.slice(runStart, i), kind: kinds[runStart] });
      runStart = i;
    }
  }
  return segments;
}

export default function OriginalMessagePanel({
  text,
  vagueWords,
  negativeStatements,
  activeHighlight,
}: {
  text: string;
  vagueWords: VerifiedVagueWord[];
  negativeStatements: VerifiedNegativeStatement[];
  activeHighlight: Range | null;
}) {
  const segments = useMemo(
    () => buildSegments(text, vagueWords, negativeStatements, activeHighlight),
    [text, vagueWords, negativeStatements, activeHighlight],
  );

  return (
    <div className="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto scrollbar-thin rounded-2xl border border-gold/40 bg-[#EFE9D8] p-8 shadow-[0_1px_2px_rgba(14,59,44,0.06),0_12px_32px_rgba(14,59,44,0.1),0_0_0_1px_rgba(184,145,47,0.05)]">
      <p className="mb-4 font-display text-sm uppercase tracking-[0.2em] text-[#6B4E16]">
        01 — Original message
      </p>
      <p className="whitespace-pre-wrap text-lg leading-relaxed text-emerald">
        {segments.map((seg, i) => {
          if (seg.kind === "active") {
            return (
              <mark
                key={i}
                id="thread-target-quote"
                className="rounded bg-emerald px-0.5 text-ivory transition-colors"
              >
                {seg.text}
              </mark>
            );
          }
          if (seg.kind === "vague") {
            return (
              <mark
                key={i}
                className="rounded-sm bg-gold-light/70 px-0.5 text-emerald underline decoration-gold decoration-dotted decoration-2 underline-offset-4"
              >
                {seg.text}
              </mark>
            );
          }
          if (seg.kind === "excluded") {
            return (
              <mark
                key={i}
                className="rounded-sm bg-transparent px-0.5 text-emerald/60 line-through decoration-emerald/50 decoration-2"
              >
                {seg.text}
              </mark>
            );
          }
          return <span key={i}>{seg.text}</span>;
        })}
      </p>
    </div>
  );
}
