"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CLUSTER_LABELS, CLUSTER_SCREEN_POS } from "./cubeLayout";

const ORDER = ["confirmed", "unclear", "missing"] as const;

const DOT_COLOR: Record<(typeof ORDER)[number], string> = {
  confirmed: "#2F7D57",
  unclear: "#E4CD85",
  missing: "#FBF8F0",
};

export default function ClusterLabels({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="pointer-events-none fixed inset-0 z-20 h-screen w-screen"
        >
          <p className="absolute left-1/2 top-[16%] -translate-x-1/2 text-center text-xs font-semibold uppercase tracking-[0.35em] text-gold-light/80">
            Example
          </p>
          {ORDER.map((cluster, i) => {
            const [left, top] = CLUSTER_SCREEN_POS[cluster];
            const { title, words } = CLUSTER_LABELS[cluster];
            return (
              <motion.div
                key={cluster}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.08, duration: 0.5 }}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-center"
                style={{ left, top }}
              >
                <p
                  className="font-display text-base font-semibold uppercase tracking-[0.2em]"
                  style={{ color: DOT_COLOR[cluster] }}
                >
                  {title}
                </p>
                <div className="mt-1.5 flex flex-col items-center gap-0.5">
                  {words.map((w) => (
                    <span key={w} className="font-sans text-sm italic text-ivory/70">
                      &ldquo;{w}&rdquo;
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
