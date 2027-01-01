"use client";

import { motion } from "framer-motion";
import type { RefObject } from "react";
import { ParallaxProvider } from "./ParallaxContext";
import DeskObjects from "./DeskObjects";
import DeskPasteBox from "./DeskPasteBox";

export default function DeskHero({
  value,
  onChange,
  onAnalyze,
  loading,
  textareaRef,
}: {
  value: string;
  onChange: (v: string) => void;
  onAnalyze: () => void;
  loading: boolean;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
}) {
  return (
    <ParallaxProvider>
      <section
        id="desk-hero"
        className="bg-linen-emerald relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-10 py-28"
      >
        <DeskObjects />

        <div className="relative z-10 mb-14 flex flex-col items-center gap-3">
          <motion.div
            initial={{ opacity: 0, y: 40, rotate: -2 }}
            whileInView={{ opacity: 1, y: 0, rotate: -2 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.8 }}
            className="torn-edge paper-shadow bg-ivory px-10 py-6"
          >
            <h2 className="font-display text-[clamp(2.2rem,5vw,4.2rem)] leading-[1.05] text-emerald">
              They said &ldquo;simple website.&rdquo;
            </h2>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 40, rotate: 1.5 }}
            whileInView={{ opacity: 1, y: 0, rotate: 1.5 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="torn-edge paper-shadow bg-ivory px-10 py-5"
          >
            <p className="font-display text-[clamp(2rem,4.4vw,3.6rem)] italic text-gold">
              What did they mean?
            </p>
          </motion.div>
        </div>

        <div id="paste-box" className="relative z-10 w-full scroll-mt-24">
          <DeskPasteBox
            value={value}
            onChange={onChange}
            onAnalyze={onAnalyze}
            loading={loading}
            textareaRef={textareaRef}
          />
        </div>
      </section>
    </ParallaxProvider>
  );
}
