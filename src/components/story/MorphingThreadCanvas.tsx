"use client";

import { Canvas } from "@react-three/fiber";
import MorphingThreadScene from "./MorphingThreadScene";

export default function MorphingThreadCanvas({
  progressRef,
  opacity = 1,
}: {
  progressRef: React.RefObject<number>;
  opacity?: number;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 6], fov: 45 }}
      className="!fixed !inset-0 !h-screen !w-screen"
      style={{ pointerEvents: "none", opacity }}
    >
      <MorphingThreadScene progressRef={progressRef} />
    </Canvas>
  );
}
