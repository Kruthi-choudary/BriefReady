"use client";

import { shapesAtProgress, chapterWeight } from "./threadMath";
import { CHAPTER_TITLES } from "./threadShapes";
import OrbitingWords from "./OrbitingWords";

const LABELS = ["name", ...CHAPTER_TITLES] as const;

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
  const fromLabel = LABELS[chapterIndex];
  const toLabel = LABELS[chapterIndex + 1];
  const fromOpacity = fadeOut(chapterLocalT);
  const toOpacity = fadeIn(chapterLocalT);

  const knotWeight = chapterWeight(progress, 1);

  return (
    <div className="pointer-events-none relative z-10 flex h-full w-full items-center justify-center">
      <OrbitingWords weight={knotWeight} />

      {fromLabel === "name" && (
        <div className="absolute flex flex-col items-center" style={{ opacity: fromOpacity, color }}>
          <h1 className="font-display text-[clamp(4.5rem,15vw,11.5rem)] leading-none">
            Brief<span className="italic text-gold-light">Ready</span>
          </h1>
          <p className="mt-6 text-xl" style={{ opacity: 0.6 }}>
            Know what was said. Ask what wasn&apos;t.
          </p>
        </div>
      )}
      {fromLabel !== "name" && (
        <p
          className="absolute max-w-3xl px-10 text-center font-display text-[clamp(2.4rem,6vw,5rem)] italic leading-tight"
          style={{ opacity: fromOpacity, color }}
        >
          {fromLabel}
        </p>
      )}

      {toLabel === "name" ? (
        <div className="absolute flex flex-col items-center" style={{ opacity: toOpacity, color }}>
          <h1 className="font-display text-[clamp(4.5rem,15vw,11.5rem)] leading-none">
            Brief<span className="italic text-gold-light">Ready</span>
          </h1>
        </div>
      ) : (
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
