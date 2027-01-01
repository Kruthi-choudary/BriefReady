import type { AiContradiction } from "@/lib/schema";

export default function ContradictionsPanel({
  contradictions,
}: {
  contradictions: AiContradiction[];
}) {
  if (contradictions.length === 0) return null;

  return (
    <div className="rounded-2xl border border-gold/40 bg-ivory/70 p-6 shadow-[0_1px_2px_rgba(14,59,44,0.06),0_12px_32px_rgba(14,59,44,0.1),0_0_0_1px_rgba(184,145,47,0.05)] backdrop-blur-md">
      <p className="font-display text-sm uppercase tracking-[0.2em] text-[#6B4E16]">
        Conflicting statements
      </p>
      <p className="mt-1 text-xs text-emerald/50">
        These disagree with each other — neither is trusted as confirmed
        until the client clears it up.
      </p>
      <ul className="mt-4 space-y-4">
        {contradictions.map((c, i) => (
          <li key={i} className="rounded-lg border border-gold/30 bg-gold-light/30 p-3">
            <p className="text-sm italic text-emerald">&ldquo;{c.quoteA}&rdquo;</p>
            <p className="my-1 text-xs font-semibold uppercase tracking-wide text-emerald/50">
              vs
            </p>
            <p className="text-sm italic text-emerald">&ldquo;{c.quoteB}&rdquo;</p>
            <p className="mt-2 text-xs text-emerald/60">{c.explanation}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
