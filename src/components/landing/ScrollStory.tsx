"use client";

import { useEffect, useRef } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/motion/scroll";

const CHAT_TEXT =
  "Hello, we run coaching classes and want a website before admissions open. Parents should see batch timings and other details. Maybe they can pay fees online also. Keep it simple but attractive.";

interface Chip {
  id: string;
  text: string;
  tray: "confirmed" | "unclear" | "missing";
  startTop: string;
  startLeft: string;
}

const CHIPS: Chip[] = [
  { id: "c1", text: "batch timings", tray: "confirmed", startTop: "34%", startLeft: "30%" },
  { id: "u1", text: "maybe...online", tray: "unclear", startTop: "52%", startLeft: "55%" },
  { id: "u2", text: "simple but attractive", tray: "unclear", startTop: "68%", startLeft: "40%" },
  { id: "m1", text: "budget", tray: "missing", startTop: "45%", startLeft: "72%" },
];

const TRAY_POSITIONS: Record<Chip["tray"], { top: string; left: string }> = {
  confirmed: { top: "78%", left: "18%" },
  unclear: { top: "78%", left: "50%" },
  missing: { top: "78%", left: "80%" },
};

export default function ScrollStory() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const { gsap } = getGsap();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          pin: stageRef.current,
        },
      });

      // Phase 1 "Read it" (0 - 0.33): gold sweep over vague words.
      tl.to(".story-label-read", { opacity: 1, duration: 0.02 }, 0)
        .to(".story-label-read", { opacity: 0, duration: 0.02 }, 0.3)
        .to(".story-vague", { backgroundColor: "rgba(228,205,133,0.85)", stagger: 0.06, duration: 0.18 }, 0.04)

        // Phase 2 "Sort it" (0.33 - 0.66): words peel into trays.
        .to(".story-label-sort", { opacity: 1, duration: 0.02 }, 0.33)
        .to(".story-label-sort", { opacity: 0, duration: 0.02 }, 0.62)
        .to(bgRef.current, { backgroundColor: "#FBF8F0", duration: 0.3 }, 0.33)
        .to(".story-bubble", { opacity: 0.15, duration: 0.2 }, 0.36)
        .to(
          ".story-chip",
          {
            top: (i, el) => TRAY_POSITIONS[el.dataset.tray as Chip["tray"]].top,
            left: (i, el) => TRAY_POSITIONS[el.dataset.tray as Chip["tray"]].left,
            scale: 1.1,
            stagger: 0.08,
            duration: 0.4,
            ease: "power2.inOut",
          },
          0.38,
        )
        .to(".story-tray", { opacity: 1, borderColor: "rgba(184,145,47,0.6)", duration: 0.3 }, 0.4)

        // Phase 3 "Settle it" (0.66 - 1): trays fold into the finished brief + stamp.
        .to(".story-label-settle", { opacity: 1, duration: 0.02 }, 0.66)
        .to(bgRef.current, { backgroundColor: "#DCE8DC", duration: 0.3 }, 0.66)
        .to([".story-bubble", ".story-tray", ".story-chip"], { opacity: 0, duration: 0.2 }, 0.7)
        .fromTo(
          ".story-brief",
          { opacity: 0, scale: 0.85 },
          { opacity: 1, scale: 1, duration: 0.3 },
          0.78,
        )
        .fromTo(
          ".story-stamp",
          { opacity: 0, scale: 1.6, rotate: -25 },
          { opacity: 1, scale: 1, rotate: -8, duration: 0.3, ease: "back.out(2)" },
          0.88,
        );
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapperRef} style={{ height: "300vh" }} className="relative">
      <div
        ref={stageRef}
        className="relative flex h-screen w-full items-center justify-center overflow-hidden"
      >
        <div ref={bgRef} className="bg-linen-emerald absolute inset-0" />

        <p className="story-label-read font-display absolute left-16 top-20 text-6xl italic text-gold opacity-0">
          Read it.
        </p>
        <p className="story-label-sort font-display absolute left-16 top-20 text-6xl italic text-gold opacity-0">
          Sort it.
        </p>
        <p className="story-label-settle font-display absolute left-16 top-20 text-6xl italic text-emerald opacity-0">
          Settle it.
        </p>

        <div className="story-bubble paper-shadow relative z-10 w-[620px] rounded-3xl rounded-tl-sm bg-ivory p-10">
          <p className="font-hand text-2xl leading-relaxed text-emerald">
            Hello, we run coaching classes and want a website before admissions
            open. Parents should see batch timings and other details.{" "}
            <span className="story-vague rounded px-1">Maybe</span> they can pay
            fees online also. Keep it{" "}
            <span className="story-vague rounded px-1">simple</span> but{" "}
            <span className="story-vague rounded px-1">attractive</span>.
          </p>
          <span className="sr-only">{CHAT_TEXT}</span>
        </div>

        {(["confirmed", "unclear", "missing"] as const).map((tray) => (
          <div
            key={tray}
            className="story-tray absolute h-28 w-44 -translate-x-1/2 rounded-xl border-2 border-dashed border-emerald/15 opacity-0"
            style={{ top: TRAY_POSITIONS[tray].top, left: TRAY_POSITIONS[tray].left }}
          >
            <p className="absolute -top-7 left-1/2 -translate-x-1/2 text-xs font-semibold uppercase tracking-wide text-emerald/60">
              {tray === "confirmed" ? "Confirmed" : tray === "unclear" ? "Unclear" : "Missing"}
            </p>
          </div>
        ))}

        {CHIPS.map((chip) => (
          <div
            key={chip.id}
            data-tray={chip.tray}
            className={`story-chip absolute z-20 -translate-x-1/2 rounded-full border px-3 py-1 font-hand text-sm shadow-md ${
              chip.tray === "confirmed"
                ? "border-emerald bg-emerald text-ivory"
                : chip.tray === "unclear"
                  ? "border-gold bg-gold-light text-emerald"
                  : "border-emerald/30 bg-transparent text-emerald/50"
            }`}
            style={{ top: chip.startTop, left: chip.startLeft }}
          >
            {chip.text}
          </div>
        ))}

        <div className="story-brief paper-shadow absolute z-30 w-[420px] rounded-2xl bg-ivory p-8 opacity-0">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-gold">
            Draft brief
          </p>
          <div className="mt-4 space-y-2">
            <div className="h-2.5 w-3/4 rounded bg-sage" />
            <div className="h-2.5 w-full rounded bg-sage" />
            <div className="h-2.5 w-2/3 rounded bg-sage" />
          </div>
        </div>
        <div className="story-stamp absolute z-40 flex h-32 w-32 items-center justify-center rounded-full border-4 border-gold bg-ivory/90 opacity-0">
          <p className="font-display text-center text-sm font-semibold uppercase leading-tight text-emerald">
            Ready
            <br />
            to quote
          </p>
        </div>
      </div>
    </div>
  );
}
