"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Canvas } from "@react-three/fiber";
import { useGoldThreadNav } from "@/components/transition/TransitionProvider";
import ClusterLabels from "./ClusterLabels";
import CubeHUD from "./CubeHUD";
import { CLUSTER_LABELS } from "./cubeLayout";

const CubeScene = dynamic(() => import("./CubeScene"), { ssr: false });

export default function CubeHero() {
  const [decoded, setDecoded] = useState(false);
  const [inView, setInView] = useState(true);
  const sectionRef = useRef<HTMLDivElement>(null);
  const { goTo } = useGoldThreadNav();

  const counts = {
    confirmed: CLUSTER_LABELS.confirmed.words.length,
    unclear: CLUSTER_LABELS.unclear.words.length,
    missing: CLUSTER_LABELS.missing.words.length,
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "50% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden"
      style={{ backgroundColor: "#04140F" }}
    >
      {/* Unmounted once well out of view — an r3f canvas keeps rendering
          every frame even when scrolled away, which gets expensive once
          the thread chapters' own canvas is also active. */}
      {inView && (
        <Canvas
          dpr={[1, 1.75]}
          gl={{ antialias: true }}
          camera={{ position: [1.6, 0.4, 6.5], fov: 32 }}
          className="!absolute !inset-0"
        >
          <CubeScene decoded={decoded} />
        </Canvas>
      )}

      <ClusterLabels visible={decoded} />
      <CubeHUD decoded={decoded} counts={counts} />

      <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-center px-16">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
          className="max-w-xl font-[family-name:var(--font-space-grotesk)] text-[clamp(3.5rem,8vw,6.5rem)] font-medium leading-[0.95] text-ivory/95"
        >
          Brief<span className="text-gold-light">Ready</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="mt-5 max-w-sm font-[family-name:var(--font-space-grotesk)] text-lg text-ivory/60"
        >
          Know what was said. Ask what wasn&apos;t.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35 }}
          className="pointer-events-auto mt-10 flex gap-4"
        >
          <button
            type="button"
            onClick={() => goTo("/studio")}
            className="rounded-full bg-gold px-7 py-3 font-display text-sm font-semibold uppercase tracking-wide text-ivory shadow-[0_8px_24px_rgba(184,145,47,0.4)] transition-transform hover:-translate-y-0.5 cursor-pointer"
          >
            Open the Studio
          </button>
          <button
            type="button"
            onClick={() => setDecoded((d) => !d)}
            className="rounded-full border border-ivory/30 px-7 py-3 font-display text-sm font-semibold uppercase tracking-wide text-ivory/80 transition-colors hover:border-gold-light hover:text-gold-light cursor-pointer"
          >
            {decoded ? "Reset" : "Decode"}
          </button>
        </motion.div>
      </div>
    </section>
  );
}
