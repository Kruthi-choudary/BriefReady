"use client";

import dynamic from "next/dynamic";
import { Canvas } from "@react-three/fiber";

const CubeScene = dynamic(() => import("./CubeScene"), { ssr: false });

// The cube's Canvas, mounted once at the page level so it can persist and
// travel across every section instead of being scoped to a single screen.
export default function CubeCanvasLayer({
  progressRef,
  decoded,
}: {
  progressRef: React.RefObject<number>;
  decoded: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ antialias: true }}
      camera={{ position: [1.6, 0.4, 6.5], fov: 32 }}
      className="!fixed !inset-0 !h-screen !w-screen"
      style={{ pointerEvents: "none" }}
    >
      <CubeScene decoded={decoded} progressRef={progressRef} />
    </Canvas>
  );
}
