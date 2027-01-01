import type { VerifiedPoint } from "./schema";
import { READY_TO_QUOTE_GATING_IDS, templatePoint } from "./template";

const WEIGHTS: Record<VerifiedPoint["status"], number> = {
  confirmed: 1,
  unclear: 0.5,
  missing: 0,
};

export interface DetailScore {
  percent: number;
  confirmed: number;
  unclear: number;
  missing: number;
}

// 10 fixed points, confirmed=1 / unclear=0.5 / missing=0, as a percentage,
// plus the raw counts behind it.
export function computeDetailScore(points: VerifiedPoint[]): DetailScore {
  if (points.length === 0) return { percent: 0, confirmed: 0, unclear: 0, missing: 0 };
  const confirmed = points.filter((p) => p.status === "confirmed").length;
  const unclear = points.filter((p) => p.status === "unclear").length;
  const missing = points.filter((p) => p.status === "missing").length;
  const sum = points.reduce((acc, p) => acc + WEIGHTS[p.status], 0);
  return {
    percent: Math.round((sum / points.length) * 100),
    confirmed,
    unclear,
    missing,
  };
}

export interface Blocker {
  id: VerifiedPoint["id"];
  label: string;
  status: VerifiedPoint["status"];
}

// Only the four points that actually block quoting — pages, features,
// deadline, and definition of done. The other six are good to have but
// don't gate "ready to quote".
export function readyToQuoteBlockers(points: VerifiedPoint[]): Blocker[] {
  return points
    .filter((p) => READY_TO_QUOTE_GATING_IDS.includes(p.id) && p.status !== "confirmed")
    .map((p) => ({ id: p.id, label: templatePoint(p.id).label, status: p.status }));
}

export function isReadyToQuote(points: VerifiedPoint[]): boolean {
  return readyToQuoteBlockers(points).length === 0;
}
