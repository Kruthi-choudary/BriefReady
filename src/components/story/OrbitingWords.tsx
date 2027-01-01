"use client";

import { motion } from "framer-motion";

const WORDS = [
  { text: "modern", radius: 150, duration: 13, phase: 0 },
  { text: "ASAP", radius: 190, duration: 17, phase: 120 },
  { text: "maybe", radius: 170, duration: 15, phase: 240 },
];

export default function OrbitingWords({ weight }: { weight: number }) {
  if (weight <= 0.02) return null;
  return (
    <div
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{ opacity: weight }}
    >
      {WORDS.map((w) => (
        <motion.div
          key={w.text}
          className="absolute left-0 top-0"
          initial={{ rotate: w.phase }}
          animate={{ rotate: w.phase + 360 }}
          transition={{ repeat: Infinity, duration: w.duration, ease: "linear" }}
        >
          <div style={{ transform: `translateX(${w.radius}px)` }}>
            <motion.span
              initial={{ rotate: -w.phase }}
              animate={{ rotate: -(w.phase + 360) }}
              transition={{ repeat: Infinity, duration: w.duration, ease: "linear" }}
              className="inline-block font-display text-xl italic text-gold-light/80"
            >
              {w.text}
            </motion.span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
