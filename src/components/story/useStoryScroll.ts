"use client";

import { useEffect, useRef } from "react";
import { getGsap } from "@/lib/motion/scroll";

// Single ScrollTrigger spanning the whole page. Deliberately ref-only (no
// React state) — the r3f scene reads progressRef every GPU frame via
// useFrame, completely decoupled from React's render cycle. Setting state
// here too would re-render the whole page on every scroll tick for no
// reason, fighting the r3f frame loop for the main thread.
export function useStoryScroll(triggerRef: React.RefObject<HTMLElement | null>) {
  const progressRef = useRef(0);

  useEffect(() => {
    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: triggerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.15,
        onUpdate: (self) => {
          progressRef.current = self.progress;
        },
      });
    });
    return () => ctx.revert();
  }, [triggerRef]);

  return { progressRef };
}
