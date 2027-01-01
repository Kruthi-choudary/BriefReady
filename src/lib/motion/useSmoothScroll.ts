"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { getGsap, prefersReducedMotion } from "./scroll";

export interface ScrollHandle {
  scrollToTop: () => void;
  scrollToSelector: (selector: string, onArrive?: () => void) => void;
}

// Wires Lenis smooth scroll into GSAP's ticker so ScrollTrigger reads the
// same scroll position Lenis is animating, instead of the raw (jumpy) native
// scroll. Skipped entirely under reduced-motion — native scroll still works.
export function useSmoothScroll(): ScrollHandle {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const { gsap, ScrollTrigger } = getGsap();

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    function raf(time: number) {
      lenis.raf(time * 1000);
    }
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return {
    scrollToTop: () => {
      if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 1.2 });
      else window.scrollTo({ top: 0, behavior: "smooth" });
    },
    scrollToSelector: (selector: string, onArrive?: () => void) => {
      const el = document.querySelector(selector);
      if (!el) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el as HTMLElement, {
          duration: 1.2,
          onComplete: onArrive,
        });
      } else {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        if (onArrive) setTimeout(onArrive, 600);
      }
    },
  };
}
