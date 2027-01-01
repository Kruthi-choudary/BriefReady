"use client";

import { motion } from "framer-motion";

export default function ChapterSection({ title }: { title: string }) {
  return (
    <section className="relative z-10 flex h-screen w-full items-center justify-center px-16">
      <motion.p
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.8 }}
        className="max-w-2xl text-center font-display text-[clamp(2.2rem,5.5vw,4.3rem)] italic leading-tight text-ivory"
      >
        {title}
      </motion.p>
    </section>
  );
}
