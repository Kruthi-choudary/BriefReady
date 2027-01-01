"use client";

import { useRef, useState } from "react";
import { useGoldThreadNav } from "@/components/transition/TransitionProvider";
import { useStoryScroll } from "./useStoryScroll";
import CubeCanvasLayer from "./cube/CubeCanvasLayer";
import ClusterLabels from "./cube/ClusterLabels";
import CubeHUD from "./cube/CubeHUD";
import { CLUSTER_LABELS } from "./cube/cubeLayout";
import { STORY_SECTIONS } from "./cube/cubeJourney";
import HeroSection from "./HeroSection";
import ChapterSection from "./ChapterSection";
import CtaSection from "./CtaSection";

export default function StoryExperience() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { progressRef } = useStoryScroll(wrapperRef);
  const { goTo } = useGoldThreadNav();
  const [decoded, setDecoded] = useState(false);

  const counts = {
    confirmed: CLUSTER_LABELS.confirmed.words.length,
    unclear: CLUSTER_LABELS.unclear.words.length,
    missing: CLUSTER_LABELS.missing.words.length,
  };

  const chapters = STORY_SECTIONS.filter((s) => s.kind === "chapter");
  const cta = STORY_SECTIONS.find((s) => s.kind === "cta")!;

  return (
    <div
      ref={wrapperRef}
      className="relative w-full"
      style={{
        backgroundColor: "#04140F",
        backgroundImage:
          "radial-gradient(ellipse 60% 45% at 18% 20%, rgba(47,125,87,0.16), transparent 60%)," +
          "radial-gradient(ellipse 55% 40% at 85% 30%, rgba(184,145,47,0.12), transparent 60%)," +
          "radial-gradient(ellipse 60% 45% at 25% 75%, rgba(184,145,47,0.1), transparent 60%)," +
          "radial-gradient(ellipse 55% 40% at 80% 85%, rgba(47,125,87,0.14), transparent 60%)",
        backgroundAttachment: "fixed",
      }}
    >
      <CubeCanvasLayer progressRef={progressRef} decoded={decoded} />
      <ClusterLabels visible={decoded} />
      <CubeHUD decoded={decoded} counts={counts} />

      <button
        type="button"
        onClick={() => goTo("/studio")}
        className="pointer-events-auto fixed right-8 top-8 z-50 rounded-full border border-gold-light bg-gold px-6 py-2.5 font-display text-sm font-semibold tracking-wide text-ivory shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer"
      >
        Check Your Brief
      </button>

      <HeroSection
        decoded={decoded}
        onToggleDecode={() => setDecoded((d) => !d)}
        onOpenStudio={() => goTo("/studio")}
      />

      {chapters.map((c) => (
        <ChapterSection key={c.title} title={c.title!} />
      ))}

      <CtaSection title={cta.title!} onOpenStudio={() => goTo("/studio")} />
    </div>
  );
}
