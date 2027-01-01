// In-memory sliding-window limiter. Known limitation (documented in the
// README): on Vercel's serverless runtime each cold instance gets its own
// memory, so this caps abuse per-instance rather than globally — adequate
// for a solo-freelancer demo tool, not a production guarantee.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 20;

const hits = new Map<string, number[]>();

export function checkRateLimit(key: string): {
  allowed: boolean;
  remaining: number;
} {
  const now = Date.now();
  const timestamps = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);

  if (timestamps.length >= MAX_REQUESTS) {
    hits.set(key, timestamps);
    return { allowed: false, remaining: 0 };
  }

  timestamps.push(now);
  hits.set(key, timestamps);
  return { allowed: true, remaining: MAX_REQUESTS - timestamps.length };
}
