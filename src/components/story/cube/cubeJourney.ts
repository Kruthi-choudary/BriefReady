// The cube's position/scale through the whole page, keyed to document
// sections rather than a pinned scroll-scrub. Content always wins: the cube
// shrinks and moves to a margin whenever a section is carrying text, and
// only gets to be large and centered during the hero and the closing CTA
// (where there's no paragraph to protect).
export interface CubeKeyframe {
  position: [number, number, number];
  scale: number;
}

export type SectionKind = "hero" | "chapter" | "cta";

export interface StorySection {
  kind: SectionKind;
  title?: string;
  cube: CubeKeyframe;
}

export const STORY_SECTIONS: StorySection[] = [
  { kind: "hero", cube: { position: [1.6, 0.4, 0], scale: 1 } },
  { kind: "chapter", title: "It starts with one message from a client.", cube: { position: [-2.7, 0, 0], scale: 0.42 } },
  { kind: "chapter", title: "You guess what they meant — and hope you guessed right.", cube: { position: [2.7, 0, 0], scale: 0.42 } },
  { kind: "chapter", title: "BriefReady finds exactly what was confirmed, in their own words.", cube: { position: [-2.7, 0, 0], scale: 0.42 } },
  { kind: "chapter", title: "And flags what's still unclear — before you quote a price.", cube: { position: [2.7, 0, 0], scale: 0.42 } },
  // Side margin, not centered — a centered overlay risked sitting right on
  // top of the CTA title depending on copy length/viewport height.
  { kind: "cta", title: "Now you're ready.", cube: { position: [-2.8, 0.2, 0], scale: 0.55 } },
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

// progress in [0,1] across the whole page -> current cube keyframe, by
// piecewise-lerping between the two bracketing sections (same technique the
// old thread used for its control points).
export function cubeAtProgress(progress: number): CubeKeyframe {
  const segments = STORY_SECTIONS.length - 1;
  const clamped = Math.min(1, Math.max(0, progress));
  const scaled = clamped * segments;
  const index = Math.min(segments - 1, Math.floor(scaled));
  const localT = scaled - index;

  const from = STORY_SECTIONS[index].cube;
  const to = STORY_SECTIONS[index + 1].cube;

  return {
    position: [
      lerp(from.position[0], to.position[0], localT),
      lerp(from.position[1], to.position[1], localT),
      lerp(from.position[2], to.position[2], localT),
    ],
    scale: lerp(from.scale, to.scale, localT),
  };
}
