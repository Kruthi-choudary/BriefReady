"use client";

import { useEffect, useRef } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/motion/scroll";

const BRIEF = "Brief".split("");
const READY = "Ready".split("");

export default function NameReveal() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      const letters = gsap.utils.toArray<HTMLElement>(".nr-letter");
      gsap.set(letters, {
        y: -140,
        opacity: 0,
        rotate: () => gsap.utils.random(-16, 16),
      });
      gsap.to(letters, {
        y: 0,
        opacity: 1,
        rotate: (i) => (i % 3 === 0 ? -3 : i % 3 === 1 ? 2 : -1.5),
        duration: 0.9,
        ease: "back.out(1.6)",
        stagger: 0.045,
        delay: 0.2,
      });
      gsap.fromTo(
        ".nr-subtitle",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.8, delay: 1.1 },
      );
      gsap.fromTo(
        ".nr-scrollcue",
        { opacity: 0 },
        { opacity: 1, duration: 0.8, delay: 1.5 },
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="flex h-full w-full flex-col items-center justify-center">
      <h1
        className="font-display flex leading-none text-ivory"
        style={{ fontSize: "clamp(4.5rem, 15vw, 11.5rem)", letterSpacing: "-0.02em" }}
      >
        {BRIEF.map((ch, i) => (
          <span key={`b-${i}`} className="nr-letter inline-block" style={{ willChange: "transform" }}>
            {ch}
          </span>
        ))}
        {READY.map((ch, i) => (
          <span
            key={`r-${i}`}
            className="nr-letter inline-block italic text-gold-light"
            style={{ willChange: "transform" }}
          >
            {ch}
          </span>
        ))}
      </h1>
      <p className="nr-subtitle font-hand mt-6 text-xl text-ivory/70">
        Know what was said. Ask what wasn&apos;t.
      </p>
      <div className="nr-scrollcue absolute bottom-12 flex flex-col items-center gap-2 text-gold">
        <span className="text-xs font-semibold uppercase tracking-[0.3em]">Scroll</span>
        <svg width="16" height="24" viewBox="0 0 16 24" className="animate-bounce">
          <path d="M8 2 V20 M2 14 L8 20 L14 14" stroke="#B8912F" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
