"use client";

import { motion } from "framer-motion";

export default function CtaSection({
  title,
  onOpenStudio,
}: {
  title: string;
  onOpenStudio: () => void;
}) {
  return (
    <section className="relative z-10 flex h-screen w-full flex-col items-center justify-center px-16 text-center">
      <motion.p
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.8 }}
        className="max-w-2xl font-display text-[clamp(2.2rem,5.5vw,4.3rem)] italic leading-tight text-ivory"
      >
        {title}
      </motion.p>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.8, delay: 0.1 }}
        className="mt-6 max-w-md font-[family-name:var(--font-space-grotesk)] text-base leading-relaxed text-ivory/60"
      >
        Paste the first message a client ever sends you. BriefReady reads it
        back as a brief — what&apos;s confirmed, what&apos;s still unclear,
        and what was never mentioned at all — so you quote with certainty
        instead of guesswork.
      </motion.p>
      <motion.button
        type="button"
        onClick={onOpenStudio}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.97 }}
        className="mt-10 rounded-full border-2 border-gold-light bg-gold px-10 py-4 font-display text-lg font-semibold tracking-wide text-ivory shadow-lg cursor-pointer"
      >
        Check Your Brief
      </motion.button>
    </section>
  );
}
