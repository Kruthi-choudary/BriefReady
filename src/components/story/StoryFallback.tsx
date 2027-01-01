"use client";

import { motion } from "framer-motion";
import { useGoldThreadNav } from "@/components/transition/TransitionProvider";
import { STORY_SECTIONS } from "./cube/cubeJourney";

const CHAPTER_TITLES = STORY_SECTIONS.filter((s) => s.kind === "chapter").map((s) => s.title!);

// Used when the browser has no WebGL, or prefers-reduced-motion is set.
// No pinning, no 3D, no scroll-scrub — just the same narrative beats as
// plain stacked sections with a simple fade-in.
export default function StoryFallback() {
  const { goTo } = useGoldThreadNav();

  return (
    <main className="bg-emerald relative min-h-screen w-full text-ivory">
      <button
        type="button"
        onClick={() => goTo("/studio")}
        className="fixed right-8 top-8 z-50 rounded-full border border-gold-light bg-gold px-6 py-2.5 font-display text-sm font-semibold tracking-wide text-ivory shadow-lg cursor-pointer"
      >
        Check Your Brief
      </button>

      <section className="flex min-h-screen flex-col items-center justify-center px-10 text-center">
        <h1 className="font-display text-[clamp(4rem,14vw,11rem)] leading-none">
          Brief<span className="italic text-gold-light">Ready</span>
        </h1>
        <p className="mt-6 text-xl text-ivory/60">
          Know what was said. Ask what wasn&apos;t.
        </p>
      </section>

      {CHAPTER_TITLES.map((title) => (
        <motion.section
          key={title}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.7 }}
          className="flex min-h-[70vh] flex-col items-center justify-center px-10 text-center"
        >
          <p className="max-w-3xl font-display text-[clamp(2.2rem,5.5vw,4.5rem)] italic leading-tight">
            {title}
          </p>
        </motion.section>
      ))}

      <section className="flex min-h-screen flex-col items-center justify-center px-10 text-center">
        <button
          type="button"
          onClick={() => goTo("/studio")}
          className="rounded-full border-2 border-gold-light bg-gold px-10 py-4 font-display text-lg font-semibold tracking-wide text-ivory shadow-lg cursor-pointer"
        >
          Check Your Brief
        </button>
      </section>
    </main>
  );
}
