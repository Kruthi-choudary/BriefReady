"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { prefersReducedMotion } from "@/lib/motion/scroll";
import { hasWebGL } from "@/lib/webgl";
import StoryFallback from "./StoryFallback";

const StoryExperience = dynamic(() => import("./StoryExperience"), {
  ssr: false,
  loading: () => <StoryFallback />,
});

export default function StoryPage() {
  const [canUse3D, setCanUse3D] = useState<boolean | null>(null);

  useEffect(() => {
    // One-time client-only capability check (WebGL/matchMedia aren't
    // available during SSR, so this can't be computed during render).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanUse3D(hasWebGL() && !prefersReducedMotion());
  }, []);

  if (canUse3D === null) return <StoryFallback />;
  return canUse3D ? <StoryExperience /> : <StoryFallback />;
}
