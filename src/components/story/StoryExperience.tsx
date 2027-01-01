"use client";

import { useEffect, useRef, useState } from "react";
import { useGoldThreadNav } from "@/components/transition/TransitionProvider";
import { useStoryScroll } from "./useStoryScroll";
import { getGsap, prefersReducedMotion } from "@/lib/motion/scroll";
import MorphingThreadCanvas from "./MorphingThreadCanvas";
import ChapterOverlay from "./ChapterOverlay";
import StrandLabels from "./StrandLabels";
import CubeHero from "./cube/CubeHero";

const CHAPTER_SEGMENTS = 4;
const VH_PER_SEGMENT = 160;

export default function StoryExperience() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { progressRef, progress } = useStoryScroll(wrapperRef);
  const { goTo } = useGoldThreadNav();
  const [threadOpacity, setThreadOpacity] = useState(0);

  // The gold thread is a persistent fixed-position canvas — it must stay
  // hidden while the cube hero is in view (otherwise its chapter-0 knot
  // renders on top of the cube) and only fade in once the chapters wrapper
  // actually scrolls into frame.
  useEffect(() => {
    // matchMedia isn't available during SSR, so this can't move to render.
    if (prefersReducedMotion()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setThreadOpacity(1);
      return;
    }
    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: "top bottom",
        end: "top top",
        scrub: 0.3,
        onUpdate: (self) => setThreadOpacity(self.progress),
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <main className="bg-emerald relative w-full text-ivory">
      <CubeHero />

      {/* Fully unmounted (not just hidden) until needed — two live r3f
          render loops at once is expensive, and the cube hero is heavy
          enough on its own. */}
      {threadOpacity > 0.001 && (
        <MorphingThreadCanvas progressRef={progressRef} opacity={threadOpacity} />
      )}

      <button
        type="button"
        onClick={() => goTo("/studio")}
        className="pointer-events-auto fixed right-8 top-8 z-50 rounded-full border border-gold-light bg-gold px-6 py-2.5 font-display text-sm font-semibold tracking-wide text-ivory shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer"
      >
        Open the Studio
      </button>

      <div
        ref={wrapperRef}
        className="relative"
        style={{ height: `${CHAPTER_SEGMENTS * VH_PER_SEGMENT}vh` }}
      >
        <div className="sticky top-0 z-10 h-screen w-full overflow-hidden">
          <ChapterOverlay progress={progress} color="#FBF8F0" />
          <StrandLabels progress={progress} color="#FBF8F0" />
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
