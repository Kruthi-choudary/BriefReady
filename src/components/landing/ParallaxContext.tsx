"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import { useMotionValue, MotionValue } from "framer-motion";

interface ParallaxCtx {
  x: MotionValue<number>;
  y: MotionValue<number>;
}

const Ctx = createContext<ParallaxCtx | null>(null);

// Tracks normalized pointer position (-1..1 on each axis, center = 0) so
// desk objects can drift a few px toward/away from the cursor. One listener
// shared by every object instead of one per object.
export function ParallaxProvider({ children }: { children: React.ReactNode }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    function handleMove(e: PointerEvent) {
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        x.set(e.clientX / window.innerWidth - 0.5);
        y.set(e.clientY / window.innerHeight - 0.5);
      });
    }
    window.addEventListener("pointermove", handleMove);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [x, y]);

  return <Ctx.Provider value={{ x, y }}>{children}</Ctx.Provider>;
}

export function useParallax() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useParallax must be used inside ParallaxProvider");
  return ctx;
}
