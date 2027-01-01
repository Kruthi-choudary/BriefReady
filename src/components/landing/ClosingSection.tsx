"use client";

import { motion } from "framer-motion";

export default function ClosingSection({ onGoToPaste }: { onGoToPaste: () => void }) {
  return (
    <section className="bg-linen-emerald relative flex min-h-screen w-full items-center justify-center overflow-hidden px-10 py-28">
      <motion.div
        initial={{ opacity: 0, x: "-30vw", y: "-10vh", rotate: -18 }}
        whileInView={{ opacity: [0, 1, 1, 0], x: "30vw", rotate: 12 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 2.2, ease: "easeInOut" }}
        className="paper-shadow pointer-events-none absolute left-1/2 top-1/3 h-20 w-28 -translate-x-1/2 rounded-sm bg-ivory"
        aria-hidden
      >
        <div className="absolute inset-x-2 top-3 h-1 rounded bg-sage" />
        <div className="absolute inset-x-2 top-6 h-1 rounded bg-sage" />
        <div className="absolute inset-x-2 top-9 h-1 w-2/3 rounded bg-sage" />
      </motion.div>

      <div className="relative z-10 flex flex-col items-center text-center">
        <motion.h2
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.9 }}
          className="font-display text-[clamp(3rem,8vw,7rem)] leading-[1.05] text-ivory"
        >
          Ask before you <span className="italic text-gold-light">build.</span>
        </motion.h2>

        <motion.button
          type="button"
          onClick={onGoToPaste}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.8, delay: 0.25 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          className="mt-12 rounded-full border-2 border-gold-light bg-gold px-10 py-4 font-display text-lg font-semibold tracking-wide text-ivory shadow-[0_10px_30px_rgba(184,145,47,0.4)] cursor-pointer"
        >
          Build the brief
        </motion.button>
      </div>
    </section>
  );
}
