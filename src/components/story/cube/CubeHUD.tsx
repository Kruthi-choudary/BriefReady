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

const DUST = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 29 + 7) % 100}%`,
  top: `${(i * 47 + 13) % 100}%`,
  size: 1.5 + (i % 4) * 1.1,
  duration: 12 + (i % 6) * 3,
  delay: (i % 9) * 0.6,
}));

const GLOW_ORBS = [
  { left: "14%", top: "22%", size: 340, color: "rgba(47,125,87,0.22)", duration: 22 },
  { left: "82%", top: "68%", size: 300, color: "rgba(184,145,47,0.18)", duration: 26 },
  { left: "70%", top: "18%", size: 220, color: "rgba(228,205,133,0.12)", duration: 19 },
];

export default function CubeHUD({
  decoded,
  counts,
}: {
  decoded: boolean;
  counts: { confirmed: number; unclear: number; missing: number };
}) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 h-screen w-screen overflow-hidden">
      {GLOW_ORBS.map((o, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            left: o.left,
            top: o.top,
            width: o.size,
            height: o.size,
            background: o.color,
            filter: "blur(60px)",
          }}
          animate={{ x: [0, 20, 0], y: [0, -24, 0] }}
          transition={{ repeat: Infinity, duration: o.duration, ease: "easeInOut" }}
        />
      ))}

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
        BriefReady — The Glass Cube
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
