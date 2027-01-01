import type { VerifiedFeatureItem } from "@/lib/schema";
import { templatePoint } from "@/lib/template";
import StatusPill from "./StatusPill";

// The "features" point is special: a single status can't represent a list
// where "payments" is confirmed and "gallery" is unclear, so it gets its own
// card listing every distinct feature item instead of one quote.
export default function FeatureChecklistCard({
  items,
}: {
  items: VerifiedFeatureItem[];
}) {
  const tp = templatePoint("features");

  return (
    <div className="rounded-2xl border border-gold/30 bg-ivory/90 p-5 shadow-sm">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg text-emerald">{tp.label}</p>
          <p className="text-xs uppercase tracking-wide text-emerald/50">{tp.category}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-emerald/30 p-3 text-sm text-emerald/50">
          {tp.hint}
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li
              key={i}
              className="flex items-start justify-between gap-3 rounded-lg bg-sage/40 p-3"
            >
              <div>
                <p className="text-sm font-medium text-emerald">{item.note}</p>
                <p className="mt-0.5 text-sm italic text-emerald/70">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <StatusPill status={item.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
