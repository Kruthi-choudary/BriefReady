"use client";

import { motion } from "framer-motion";

export default function HeroSection({
  decoded,
  onToggleDecode,
  onOpenStudio,
}: {
  decoded: boolean;
  onToggleDecode: () => void;
  onOpenStudio: () => void;
}) {
  return (
    <section className="relative z-10 flex h-screen w-full flex-col justify-center px-16">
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
        className="mt-10 flex gap-4"
      >
        <button
          type="button"
          onClick={onOpenStudio}
          className="rounded-full bg-gold px-7 py-3 font-display text-sm font-semibold uppercase tracking-wide text-ivory shadow-[0_8px_24px_rgba(184,145,47,0.4)] transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          Check Your Brief
        </button>
        <button
          type="button"
          onClick={onToggleDecode}
          className="rounded-full border border-ivory/30 px-7 py-3 font-display text-sm font-semibold uppercase tracking-wide text-ivory/80 transition-colors hover:border-gold-light hover:text-gold-light cursor-pointer"
        >
          {decoded ? "Reset" : "Decode"}
        </button>
      </motion.div>
    </section>
  );
}
