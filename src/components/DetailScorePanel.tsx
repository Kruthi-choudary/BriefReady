import type { VerifiedPoint } from "@/lib/schema";
import { computeDetailScore, isReadyToQuote, readyToQuoteBlockers } from "@/lib/score";

export default function DetailScorePanel({ points }: { points: VerifiedPoint[] }) {
  const score = computeDetailScore(points);
  const ready = isReadyToQuote(points);
  const blockers = readyToQuoteBlockers(points);

  return (
    <div className="rounded-2xl border border-gold/40 bg-ivory/70 p-6 shadow-[0_1px_2px_rgba(14,59,44,0.06),0_12px_32px_rgba(14,59,44,0.1),0_0_0_1px_rgba(184,145,47,0.05)] backdrop-blur-md">
      <div className="flex items-center justify-between">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-[#6B4E16]">
          Detail score
        </p>
        <p className="font-display text-2xl text-emerald">{score.percent}%</p>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-emerald/10">
        <div
          className="h-full rounded-full bg-emerald transition-all"
          style={{ width: `${score.percent}%` }}
        />
      </div>

      <div className="mt-3 flex gap-4 text-xs text-emerald/60">
        <span>
          <span className="font-semibold text-emerald">{score.confirmed}</span> confirmed
        </span>
        <span>
          <span className="font-semibold text-emerald">{score.unclear}</span> unclear
        </span>
        <span>
          <span className="font-semibold text-emerald">{score.missing}</span> missing
        </span>
      </div>

      <div className="mt-5 rounded-lg border border-dashed border-emerald/25 p-3">
        {ready ? (
          <p className="text-sm font-semibold text-emerald">Ready to quote</p>
        ) : (
          <>
            <p className="text-sm font-semibold text-gold">Not ready to quote</p>
            <ul className="mt-1.5 space-y-0.5">
              {blockers.map((b) => (
                <li key={b.id} className="text-xs text-emerald/60">
                  — {b.label} ({b.status === "missing" ? "missing" : "unclear"})
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
