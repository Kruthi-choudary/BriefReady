"use client";

import { useRef } from "react";
import { useGoldThreadNav } from "@/components/transition/TransitionProvider";
import { useStoryScroll } from "./useStoryScroll";
import { smoothstep, lerpColor } from "./colorUtils";
import MorphingThreadCanvas from "./MorphingThreadCanvas";
import ChapterOverlay from "./ChapterOverlay";
import StrandLabels from "./StrandLabels";

const SEGMENTS = 5;
const VH_PER_SEGMENT = 160;

const IVORY = "#FBF8F0";
const EMERALD = "#0E3B2C";

export default function StoryExperience() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { progressRef, progress } = useStoryScroll(wrapperRef);
  const { goTo } = useGoldThreadNav();

  // Chapters 0-1 read on ivory (gallery-quiet); the story "turns deep
  // emerald" right as chapter 2 begins, per the brief.
  const toEmerald = smoothstep(0.17, 0.37, progress);
  const bgColor = lerpColor(IVORY, EMERALD, toEmerald);
  const textColor = lerpColor(EMERALD, IVORY, toEmerald);

  return (
    <main className="relative w-full" style={{ backgroundColor: bgColor, color: textColor }}>
      <MorphingThreadCanvas progressRef={progressRef} />

      <button
        type="button"
        onClick={() => goTo("/studio")}
        className="pointer-events-auto fixed right-8 top-8 z-50 rounded-full border border-gold-light bg-gold px-6 py-2.5 font-display text-sm font-semibold tracking-wide text-ivory shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer"
      >
        Open the Studio
      </button>

      <div ref={wrapperRef} className="relative" style={{ height: `${SEGMENTS * VH_PER_SEGMENT}vh` }}>
        <div className="sticky top-0 z-10 h-screen w-full overflow-hidden">
          <ChapterOverlay progress={progress} color={textColor} />
          <StrandLabels progress={progress} color={textColor} />
        </div>
      </div>

      <section className="relative z-10 flex min-h-screen flex-col items-center justify-center px-10 text-center">
        <button
          type="button"
          onClick={() => goTo("/studio")}
          className="pointer-events-auto rounded-full border-2 border-gold-light bg-gold px-10 py-4 font-display text-lg font-semibold tracking-wide text-ivory shadow-lg cursor-pointer"
        >
          Open the Studio
        </button>
      </section>
    </main>
  );
}
