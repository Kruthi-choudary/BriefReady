"use client";

import { MotionConfig } from "framer-motion";

// Makes every Framer Motion animation in the app honor the OS-level
// prefers-reduced-motion setting automatically, instead of needing each
// component to check it individually.
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
