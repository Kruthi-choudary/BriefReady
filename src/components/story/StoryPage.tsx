"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { prefersReducedMotion } from "@/lib/motion/scroll";
import { hasWebGL } from "@/lib/webgl";
import StoryFallback from "./StoryFallback";
import StoryLoading from "./StoryLoading";

const StoryExperience = dynamic(() => import("./StoryExperience"), {
  ssr: false,
  loading: () => <StoryLoading />,
});

export default function StoryPage() {
  const [canUse3D, setCanUse3D] = useState<boolean | null>(null);

  useEffect(() => {
    // One-time client-only capability check (WebGL/matchMedia aren't
    // available during SSR, so this can't be computed during render).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanUse3D(hasWebGL() && !prefersReducedMotion());
  }, []);

  // Not yet determined — show a neutral placeholder that matches the real
  // hero's background rather than the (visually distinct) no-WebGL
  // fallback, so most visitors never see a flash of a different design.
  if (canUse3D === null) return <StoryLoading />;
  return canUse3D ? <StoryExperience /> : <StoryFallback />;
}
