import type { VerifiedPoint } from "./schema";
import { templatePoint } from "./template";

const WEIGHTS: Record<VerifiedPoint["status"], number> = {
  confirmed: 1,
  unclear: 0.5,
  missing: 0,
};

// 10 fixed points, confirmed=1 / unclear=0.5 / missing=0, as a percentage.
export function computeDetailScore(points: VerifiedPoint[]): number {
  if (points.length === 0) return 0;
  const sum = points.reduce((acc, p) => acc + WEIGHTS[p.status], 0);
  return Math.round((sum / points.length) * 100);
}

export interface Blocker {
  id: VerifiedPoint["id"];
  label: string;
  status: VerifiedPoint["status"];
}

// A point blocks quoting unless it's Confirmed — Unclear still needs a real answer.
export function readyToQuoteBlockers(points: VerifiedPoint[]): Blocker[] {
  return points
    .filter((p) => p.status !== "confirmed")
    .map((p) => ({ id: p.id, label: templatePoint(p.id).label, status: p.status }));
}

export function isReadyToQuote(points: VerifiedPoint[]): boolean {
  return readyToQuoteBlockers(points).length === 0;
}
