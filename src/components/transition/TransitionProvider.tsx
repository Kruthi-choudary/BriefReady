"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

interface TransitionCtx {
  goTo: (href: string) => void;
}

const Ctx = createContext<TransitionCtx | null>(null);

export function useGoldThreadNav() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useGoldThreadNav must be used inside TransitionProvider");
  return ctx;
}

const SWEEP_MS = 600;
const SETTLE_MS = 260;

export default function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [sweeping, setSweeping] = useState(false);
  const busyRef = useRef(false);

  const goTo = useCallback(
    (href: string) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setSweeping(true);

      window.setTimeout(() => {
        router.push(href);
      }, SWEEP_MS * 0.55);

      window.setTimeout(() => {
        setSweeping(false);
        busyRef.current = false;
      }, SWEEP_MS + SETTLE_MS);
    },
    [router],
  );

  return (
    <Ctx.Provider value={{ goTo }}>
      {children}
      <AnimatePresence>
        {sweeping && (
          <motion.div
            className="pointer-events-none fixed inset-0 z-[200]"
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            exit={{ opacity: 0 }}
            transition={{ duration: SWEEP_MS / 1000, ease: [0.76, 0, 0.24, 1] }}
            style={{
              background:
                "linear-gradient(100deg, transparent 0%, rgba(228,205,133,0.2) 12%, #cda646 32%, #8a6a1f 50%, #cda646 68%, rgba(228,205,133,0.2) 88%, transparent 100%)",
            }}
          >
            <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-ivory/80 shadow-[0_0_30px_10px_rgba(251,248,240,0.5)]" />
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
