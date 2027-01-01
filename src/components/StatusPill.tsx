import type { PointStatus } from "@/lib/schema";

const STYLES: Record<PointStatus, string> = {
  confirmed: "bg-emerald text-ivory border-emerald",
  unclear: "bg-gold-light text-emerald border-gold",
  missing: "bg-transparent text-emerald/60 border-emerald/30",
};

const LABELS: Record<PointStatus, string> = {
  confirmed: "Confirmed",
  unclear: "Unclear",
  missing: "To be confirmed",
};

export default function StatusPill({ status }: { status: PointStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-medium tracking-wide uppercase ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  );
}
