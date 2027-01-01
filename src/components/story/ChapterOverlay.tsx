"use client";

import { shapesAtProgress, chapterWeight } from "./threadMath";
import { CHAPTER_TITLES } from "./threadShapes";
import OrbitingWords from "./OrbitingWords";

function fadeOut(localT: number) {
  return Math.max(0, 1 - localT * 2.6);
}
function fadeIn(localT: number) {
  return Math.max(0, Math.min(1, (localT - 0.55) * 2.6));
}

export default function ChapterOverlay({
  progress,
  color,
}: {
  progress: number;
  color: string;
}) {
  const { chapterIndex, chapterLocalT } = shapesAtProgress(progress);
  const fromLabel = CHAPTER_TITLES[chapterIndex];
  const toLabel = CHAPTER_TITLES[chapterIndex + 1];
  const fromOpacity = fadeOut(chapterLocalT);
  const toOpacity = fadeIn(chapterLocalT);

  // Knot is chapter 0 now (the cube hero handles the old "name" beat).
  const knotWeight = chapterWeight(progress, 0);

  return (
    <div className="pointer-events-none relative z-10 flex h-full w-full items-center justify-center">
      <OrbitingWords weight={knotWeight} />

      <p
        className="absolute max-w-3xl px-10 text-center font-display text-[clamp(2.4rem,6vw,5rem)] italic leading-tight"
        style={{ opacity: fromOpacity, color }}
      >
        {fromLabel}
      </p>
      {toLabel && (
        <p
          className="absolute max-w-3xl px-10 text-center font-display text-[clamp(2.4rem,6vw,5rem)] italic leading-tight"
          style={{ opacity: toOpacity, color }}
        >
          {toLabel}
        </p>
      )}
    </div>
  );
}
