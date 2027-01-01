"use client";

import { useEffect, useState } from "react";

// Draws a thin gold thread from the highlighted quote in the original
// message to the active checklist card, so the connection reads as one
// continuous line rather than two separately-highlighted things.
export default function GoldThreadConnector({ activeKey }: { activeKey: string | null }) {
  const [path, setPath] = useState<string | null>(null);

  useEffect(() => {
    // Measures real DOM positions of two separately-rendered elements — an
    // external-system sync that can't be computed during render.
    if (!activeKey) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPath(null);
      return;
    }

    function update() {
      const quoteEl = document.getElementById("thread-target-quote");
      const pointEl = document.getElementById("thread-target-point");
      if (!quoteEl || !pointEl) {
        setPath(null);
        return;
      }
      const qr = quoteEl.getBoundingClientRect();
      const pr = pointEl.getBoundingClientRect();
      const x1 = qr.right;
      const y1 = qr.top + qr.height / 2;
      const x2 = pr.left;
      const y2 = pr.top + pr.height / 2;
      const midX = (x1 + x2) / 2;
      setPath(`M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const id = window.setInterval(update, 150);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.clearInterval(id);
    };
  }, [activeKey]);

  if (!path) return null;

  return (
    <svg className="pointer-events-none fixed inset-0 z-40 h-screen w-screen">
      <path
        d={path}
        fill="none"
        stroke="#B8912F"
        strokeWidth={1.5}
        strokeDasharray="3 5"
        opacity={0.85}
      />
    </svg>
  );
}
