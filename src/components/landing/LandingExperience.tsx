"use client";

import { useEffect, useRef } from "react";
import type { ReactNode, RefObject } from "react";
import type { ScrollHandle } from "@/lib/motion/useSmoothScroll";
import { getGsap, prefersReducedMotion } from "@/lib/motion/scroll";
import NameReveal from "./NameReveal";
import DeskHero from "./DeskHero";
import ScrollStory from "./ScrollStory";
import ClosingSection from "./ClosingSection";

export default function LandingExperience({
  value,
  onChange,
  onAnalyze,
  loading,
  textareaRef,
  scroll,
  results,
}: {
  value: string;
  onChange: (v: string) => void;
  onAnalyze: () => void;
  loading: boolean;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  scroll: ScrollHandle;
  results?: ReactNode;
}) {
  const spacerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) {
      if (overlayRef.current) overlayRef.current.style.display = "none";
      return;
    }
    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      gsap.set(overlayRef.current, { transformOrigin: "top left" });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: spacerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });

      tl.to(
        ".nr-letter",
        {
          rotationX: 22,
          rotationY: (i) => (i % 2 === 0 ? -16 : 16),
          transformPerspective: 600,
          stagger: 0.015,
          ease: "power1.inOut",
        },
        0,
      )
        .to(".nr-subtitle, .nr-scrollcue", { opacity: 0, y: -24, duration: 0.25 }, 0)
        .to(bgRef.current, { opacity: 0, duration: 0.3 }, 0.15)
        .to(
          overlayRef.current,
          { scale: 0.15, duration: 0.6, ease: "power2.inOut" },
          0.2,
        );
    });

    return () => ctx.revert();
  }, []);

  function goToPaste() {
    scroll.scrollToSelector("#paste-box", () => textareaRef?.current?.focus());
  }

  return (
    <div className="relative">
      <div
        ref={overlayRef}
        className="pointer-events-none fixed inset-0 z-50 h-screen w-screen"
      >
        <div ref={bgRef} className="bg-linen-emerald absolute inset-0" />
        <div
          className="pointer-events-auto absolute inset-0 cursor-pointer"
          onClick={() => scroll.scrollToTop()}
          role="button"
          aria-label="Back to top"
        >
          <NameReveal />
        </div>
      </div>

      <button
        type="button"
        onClick={goToPaste}
        className="pointer-events-auto fixed right-6 top-6 z-[60] rounded-full border border-gold bg-ivory/90 px-4 py-2 font-sans text-xs font-semibold uppercase tracking-wide text-emerald shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer"
      >
        Skip to paste →
      </button>

      <div
        ref={spacerRef}
        className="bg-linen-emerald"
        style={{ height: "220vh" }}
        aria-hidden
      />

      <DeskHero
        value={value}
        onChange={onChange}
        onAnalyze={onAnalyze}
        loading={loading}
        textareaRef={textareaRef}
      />

      {results && (
        <div id="results" className="bg-linen-ivory w-full scroll-mt-10 px-10 py-16">
          <div className="mx-auto max-w-[1440px]">{results}</div>
        </div>
      )}

      <ScrollStory />
      <ClosingSection onGoToPaste={goToPaste} />
    </div>
  );
}
