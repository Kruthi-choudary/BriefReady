import type { VerifiedNegativeStatement } from "@/lib/schema";

export default function NotIncludedPanel({
  items,
}: {
  items: VerifiedNegativeStatement[];
}) {
  if (items.length === 0) return null;

  return (
    <div className="min-h-[170px] rounded-2xl border border-gold/40 bg-ivory/70 p-6 shadow-[0_1px_2px_rgba(14,59,44,0.06),0_12px_32px_rgba(14,59,44,0.1),0_0_0_1px_rgba(184,145,47,0.05)] backdrop-blur-md">
      <p className="font-display text-sm uppercase tracking-[0.2em] text-[#6B4E16]">
        Not included
      </p>
      <p className="mt-1 text-xs text-emerald/50">
        Things the client explicitly said not to build — kept out of the brief
        on purpose, not by accident.
      </p>
      <ul className="mt-4 space-y-3">
        {items.map((item, i) => (
          <li key={i} className="rounded-lg border border-dashed border-emerald/25 p-3">
            <p className="text-sm italic text-emerald/70">&ldquo;{item.quote}&rdquo;</p>
            <p className="mt-1 text-xs text-emerald/50">{item.note}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
