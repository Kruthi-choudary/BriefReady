"use client";

import { useEffect, useRef, useState } from "react";
import { getGsap } from "@/lib/motion/scroll";

// Single ScrollTrigger spanning the whole chapters wrapper. `progressRef` is
// for the r3f scene (read every GPU frame via useFrame, no React re-render
// cost); `progress` state is for the lightweight text overlays, which can
// afford to re-render on scroll. Reduced-motion is handled by the caller
// (StoryPage renders StoryFallback instead of ever mounting this).
export function useStoryScroll(triggerRef: React.RefObject<HTMLElement | null>) {
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: triggerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          setProgress(self.progress);
        },
      });
    });
    return () => ctx.revert();
  }, [triggerRef]);

  return { progressRef, progress };
}
