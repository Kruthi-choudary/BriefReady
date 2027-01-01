"use client";

import { motion } from "framer-motion";

function CornerMark({ corner }: { corner: "tl" | "tr" | "bl" | "br" }) {
  const base = "absolute h-6 w-6 border-gold";
  const styles: Record<typeof corner, string> = {
    tl: "left-6 top-6 border-l-2 border-t-2",
    tr: "right-6 top-6 border-r-2 border-t-2",
    bl: "left-6 bottom-6 border-l-2 border-b-2",
    br: "right-6 bottom-6 border-r-2 border-b-2",
  };
  return <div className={`${base} ${styles[corner]}`} />;
}

const DUST = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  top: `${(i * 53 + 11) % 100}%`,
  size: 2 + (i % 3),
  duration: 14 + (i % 5) * 3,
  delay: (i % 7) * 0.8,
}));

export default function CubeHUD({
  decoded,
  counts,
}: {
  decoded: boolean;
  counts: { confirmed: number; unclear: number; missing: number };
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <CornerMark corner="tl" />
      <CornerMark corner="bl" />
      <CornerMark corner="br" />

      {DUST.map((d, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-gold-light/40"
          style={{ left: d.left, top: d.top, width: d.size, height: d.size }}
          animate={{ y: [0, -18, 0], opacity: [0.15, 0.5, 0.15] }}
          transition={{ repeat: Infinity, duration: d.duration, delay: d.delay, ease: "easeInOut" }}
        />
      ))}

      <p className="absolute bottom-7 left-7 font-mono text-[10px] uppercase tracking-[0.3em] text-ivory/40">
        Scene 01 — The Message
      </p>

      <div className="absolute bottom-7 right-7 flex gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
        <span style={{ color: "#2F7D57" }}>
          Confirmed {decoded ? counts.confirmed : "—"}
        </span>
        <span style={{ color: "#E4CD85" }}>
          Unclear {decoded ? counts.unclear : "—"}
        </span>
        <span>Missing {decoded ? counts.missing : "—"}</span>
      </div>
    </div>
  );
}
