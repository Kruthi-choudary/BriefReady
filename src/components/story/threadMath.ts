import { KEYFRAMES, type Vec3Like, type StrandSet } from "./threadShapes";

const SEGMENTS = KEYFRAMES.length - 1;

function lerpPoint(a: Vec3Like, b: Vec3Like, t: number): Vec3Like {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
}

function lerpStrand(a: Vec3Like[], b: Vec3Like[], t: number): Vec3Like[] {
  return a.map((p, i) => lerpPoint(p, b[i], t));
}

export interface InterpolatedShapes extends StrandSet {
  chapterIndex: number;
  chapterLocalT: number;
}

// progress in [0,1] across the whole story -> strand point sets, by
// piecewise-lerping between the two bracketing keyframes.
export function shapesAtProgress(progress: number): InterpolatedShapes {
  const clamped = Math.min(1, Math.max(0, progress));
  const scaled = clamped * SEGMENTS;
  const chapterIndex = Math.min(SEGMENTS - 1, Math.floor(scaled));
  const chapterLocalT = scaled - chapterIndex;

  const from = KEYFRAMES[chapterIndex];
  const to = KEYFRAMES[chapterIndex + 1];

  return {
    a: lerpStrand(from.a, to.a, chapterLocalT),
    b: lerpStrand(from.b, to.b, chapterLocalT),
    c: lerpStrand(from.c, to.c, chapterLocalT),
    chapterIndex,
    chapterLocalT,
  };
}

// Organic "restless" jitter weighting — peaks at the given chapter index,
// fades out elsewhere.
export function chapterWeight(progress: number, chapterIndex: number): number {
  const scaled = progress * SEGMENTS;
  const d = Math.abs(scaled - chapterIndex);
  return Math.max(0, 1 - d);
}

export function applyJitter(points: Vec3Like[], time: number, amplitude: number): Vec3Like[] {
  if (amplitude <= 0.0001) return points;
  return points.map((p, i) => ({
    x: p.x + Math.sin(time * 1.7 + i * 1.3) * amplitude,
    y: p.y + Math.cos(time * 1.4 + i * 1.9) * amplitude,
    z: p.z + Math.sin(time * 2.1 + i * 0.8) * amplitude * 0.6,
  }));
}
