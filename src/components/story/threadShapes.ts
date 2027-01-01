// Three independent strands (A/B/C) that sometimes coincide (reads as "one
// thread") and sometimes diverge. Mapping to the narrative:
//   ch0-1: A=B=C   — one thread / one tight knot
//   ch2:   A peels away (becomes Confirmed); B=C stay tangled (the rest)
//   ch3:   A straightens fully (Confirmed); B=C loosen but stay together
//   ch4:   B and C finally separate — B beaded (Unclear), C dashed (Missing)
//   ch5:   A=B=C converge again into one braided circle
//
// Every shape is exactly N_POINTS long so keyframes can be lerped index-by-
// index with no topology changes.
export const N_POINTS = 9;

export interface Vec3Like {
  x: number;
  y: number;
  z: number;
}

function weave(): Vec3Like[] {
  return Array.from({ length: N_POINTS }, (_, i) => {
    const x = -3.2 + (6.4 * i) / (N_POINTS - 1);
    return { x, y: 0.22 * Math.sin(i * 1.1), z: 1.0 * Math.sin(i * 1.7) };
  });
}

function knot(tightness = 1): Vec3Like[] {
  return Array.from({ length: N_POINTS }, (_, i) => {
    const t = 0.3 + (i * (2 * Math.PI - 0.6)) / (N_POINTS - 1);
    const x = 0.22 * tightness * (Math.sin(t) + 1.6 * Math.sin(2 * t));
    const y = 0.22 * tightness * (Math.cos(t) - 1.6 * Math.cos(2 * t));
    const z = 0.4 * tightness * Math.sin(3 * t);
    return { x, y, z };
  });
}

function straight(yOffset: number, waviness = 0): Vec3Like[] {
  return Array.from({ length: N_POINTS }, (_, i) => {
    const x = -2.6 + (5.2 * i) / (N_POINTS - 1);
    return { x, y: yOffset + waviness * Math.sin(i * 0.9), z: 0 };
  });
}

function gentleCurve(yOffset: number, amp: number, zAmp: number): Vec3Like[] {
  return Array.from({ length: N_POINTS }, (_, i) => {
    const x = -2.4 + (4.8 * i) / (N_POINTS - 1);
    return {
      x,
      y: yOffset + amp * Math.sin(0.6 + i * 0.8),
      z: zAmp * Math.cos(i * 0.7),
    };
  });
}

function circle(radius: number, phase: number): Vec3Like[] {
  return Array.from({ length: N_POINTS }, (_, i) => {
    const t = phase + (i * 2 * Math.PI) / (N_POINTS - 1);
    return { x: radius * Math.cos(t), y: radius * Math.sin(t) * 0.9, z: 0.3 * Math.sin(t * 2) };
  });
}

export interface StrandSet {
  a: Vec3Like[];
  b: Vec3Like[];
  c: Vec3Like[];
}

const name = weave();
const ch1Knot = knot(1);

const ch2A = gentleCurve(0.9, 0.35, 0.3); // peeling toward "Confirmed"
const ch2BC = knot(0.75);
ch2BC.forEach((p) => {
  p.x += 0.6;
}); // the unresolved remainder, nudged right

const ch3A = straight(0.95, 0.06); // nearly straightened: Confirmed
const ch3BC = knot(0.55);
ch3BC.forEach((p) => {
  p.x += 0.4;
});

const ch4A = straight(0.95, 0.04);
const ch4B = gentleCurve(-0.05, 0.3, 0.15); // Unclear
const ch4C = gentleCurve(-1.0, 0.22, -0.2); // Missing

const ch5Circle = circle(1.5, 0);

export const KEYFRAMES: StrandSet[] = [
  { a: name, b: name, c: name }, // 0: Name
  { a: ch1Knot, b: ch1Knot, c: ch1Knot }, // 1: Knot
  { a: ch2A, b: ch2BC, c: ch2BC }, // 2: Split
  { a: ch3A, b: ch3BC, c: ch3BC }, // 3: Confirmed straightens
  { a: ch4A, b: ch4B, c: ch4C }, // 4: Unclear + Missing separate
  { a: ch5Circle, b: ch5Circle, c: ch5Circle }, // 5: Braided circle
];

export const CHAPTER_TITLES = [
  "It starts with one message.",
  "Then everyone guesses.",
  "Find what was said.",
  "Question what wasn't clear.",
  "Now you're ready.",
];
