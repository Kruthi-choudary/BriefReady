"use client";

import { useBriefStudio } from "@/lib/useBriefStudio";
import { buildBriefText } from "@/lib/brief-text";
import { useGoldThreadNav } from "@/components/transition/TransitionProvider";
import PasteBox from "@/components/PasteBox";
import OriginalMessagePanel from "@/components/OriginalMessagePanel";
import ReviewChecklist from "@/components/ReviewChecklist";
import QuestionsPanel from "@/components/QuestionsPanel";
import CopyButton from "@/components/CopyButton";
import GoldThreadConnector from "@/components/studio/GoldThreadConnector";

export default function StudioPage() {
  const {
    message,
    setMessage,
    analyzedMessage,
    result,
    loading,
    error,
    activeId,
    activeHighlight,
    handleAnalyze,
    handleActivate,
    handleEditPoint,
  } = useBriefStudio();
  const { goTo } = useGoldThreadNav();

  return (
    <>
      <div
        className="fixed inset-0 -z-10"
        style={{
          backgroundColor: "#FBF8F0",
          backgroundImage:
            "linear-gradient(to bottom, rgba(4,20,15,0.92) 0%, rgba(14,59,44,0.35) 16%, rgba(14,59,44,0.1) 32%, transparent 48%)," +
            "radial-gradient(ellipse 70% 50% at 8% 0%, rgba(14,59,44,0.16), transparent 60%)," +
            "radial-gradient(ellipse 60% 45% at 100% 8%, rgba(184,145,47,0.14), transparent 60%)," +
            "radial-gradient(ellipse 65% 55% at 4% 55%, rgba(14,59,44,0.1), transparent 65%)," +
            "radial-gradient(ellipse 60% 50% at 96% 60%, rgba(184,145,47,0.08), transparent 65%)," +
            "radial-gradient(ellipse 70% 55% at 10% 100%, rgba(14,59,44,0.12), transparent 65%)," +
            "radial-gradient(ellipse 60% 45% at 95% 100%, rgba(184,145,47,0.09), transparent 65%)",
        }}
      />
      <main className="mx-auto min-h-screen w-full max-w-[1440px] px-10 py-10 font-[family-name:var(--font-space-grotesk)]">
      <header className="mb-8 flex items-baseline justify-between">
        <div>
          <h1 className="font-display text-4xl text-ivory">BriefReady Studio</h1>
          <p className="mt-1 text-sm text-ivory/70">
            Know what your client has said, and what you still need to ask.
          </p>
        </div>
        <button
          type="button"
          onClick={() => goTo("/")}
          className="rounded-full border border-gold-light px-5 py-2 text-xs font-semibold uppercase tracking-wide text-ivory transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          ← Back to the story
        </button>
      </header>
      <div className="gold-rule mb-8" />

      <div className="mb-8">
        <PasteBox
          value={message}
          onChange={setMessage}
          onAnalyze={handleAnalyze}
          loading={loading}
        />
        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
        )}
        {result?.usedFallback && (
          <p className="mt-3 rounded-lg border border-gold bg-gold-light/40 px-4 py-2 text-sm text-emerald">
            The AI model was unavailable, so this brief was built with a simpler
            rule-based fallback
            {result.fallbackReason ? `: ${result.fallbackReason}` : "."} Review it
            carefully.
          </p>
        )}
      </div>

      {result && (
        <>
          <GoldThreadConnector activeKey={activeId} />
          <div className="grid grid-cols-2 items-start gap-8">
            <OriginalMessagePanel
              text={analyzedMessage}
              vagueWords={result.vagueWords}
              activeHighlight={activeHighlight}
            />
            <ReviewChecklist
              points={result.points}
              activeId={activeId}
              onActivate={handleActivate}
              onEditPoint={handleEditPoint}
            />
          </div>

          <div className="mt-8 grid grid-cols-2 gap-8">
            <QuestionsPanel questions={result.questions} />
            <div className="rounded-2xl border border-gold/40 bg-white/80 p-6 shadow-[0_1px_2px_rgba(14,59,44,0.06),0_12px_32px_rgba(14,59,44,0.1),0_0_0_1px_rgba(184,145,47,0.05)] backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <p className="font-display text-sm uppercase tracking-[0.2em] text-gold">
                  Draft brief
                </p>
                <CopyButton text={buildBriefText(result.points)} label="Copy brief" />
              </div>
              <p className="mt-3 text-sm text-emerald/60">
                Copies the checklist above as plain text, ready to paste into an
                email or proposal.
              </p>
            </div>
          </div>
        </>
      )}
      </main>
    </>
  );
}
