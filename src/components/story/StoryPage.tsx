"use client";

import { useGoldThreadNav } from "@/components/transition/TransitionProvider";

export default function StoryPage() {
  const { goTo } = useGoldThreadNav();

  return (
    <main className="bg-emerald relative min-h-screen w-full text-ivory">
      <button
        type="button"
        onClick={() => goTo("/studio")}
        className="fixed right-8 top-8 z-50 rounded-full border border-gold-light bg-gold px-6 py-2.5 font-display text-sm font-semibold tracking-wide text-ivory shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer"
      >
        Open the Studio
      </button>

      <section className="flex min-h-screen flex-col items-center justify-center px-10 text-center">
        <h1 className="font-display text-[clamp(4rem,14vw,11rem)] leading-none">
          Brief<span className="italic text-gold-light">Ready</span>
        </h1>
        <p className="mt-6 text-lg text-ivory/60">(story chapters go here)</p>
      </section>

      <section className="flex min-h-screen flex-col items-center justify-center px-10 text-center">
        <button
          type="button"
          onClick={() => goTo("/studio")}
          className="rounded-full border-2 border-gold-light bg-gold px-10 py-4 font-display text-lg font-semibold tracking-wide text-ivory shadow-lg cursor-pointer"
        >
          Open the Studio
        </button>
      </section>
    </main>
  );
}
