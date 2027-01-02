import type { AiExpectation, ExpectationRating } from "@/lib/schema";

const RATING_LABEL: Record<ExpectationRating, string> = {
  reasonable: "Reasonable",
  needs_discussion: "Needs discussion",
  risky: "Risky",
};

const RATING_STYLE: Record<ExpectationRating, string> = {
  reasonable: "bg-emerald text-ivory border-emerald",
  needs_discussion: "bg-gold-light text-emerald border-gold",
  risky: "bg-red-50 text-red-700 border-red-200",
};

// Rates the expectation itself, not the client — kept separate from the
// brief/questions text since it's the freelancer's own read on risk, not
// something to send along.
export default function ExpectationsPanel({
  expectations,
}: {
  expectations: AiExpectation[];
}) {
  if (expectations.length === 0) return null;

  return (
    <div className="rounded-2xl border border-gold/40 bg-ivory/70 p-6 shadow-[0_1px_2px_rgba(14,59,44,0.06),0_12px_32px_rgba(14,59,44,0.1),0_0_0_1px_rgba(184,145,47,0.05)] backdrop-blur-md">
      <p className="font-display text-sm uppercase tracking-[0.2em] text-[#6B4E16]">
        Expectation check
      </p>
      <p className="mt-1 text-xs text-emerald/50">
        Rates each expectation the client set, not the client themselves.
      </p>
      <ul className="mt-4 space-y-3">
        {expectations.map((e, i) => (
          <li key={i} className="rounded-lg border border-dashed border-emerald/25 p-3">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm italic text-emerald/80">&ldquo;{e.quote}&rdquo;</p>
              <span
                className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[10px] font-medium tracking-wide uppercase ${RATING_STYLE[e.rating]}`}
              >
                {RATING_LABEL[e.rating]}
              </span>
            </div>
            <p className="mt-1 text-xs text-emerald/60">{e.reason}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
