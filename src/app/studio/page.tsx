"use client";

import { useBriefStudio } from "@/lib/useBriefStudio";
import { buildBriefText } from "@/lib/brief-text";
import { useGoldThreadNav } from "@/components/transition/TransitionProvider";
import PasteBox from "@/components/PasteBox";
import OriginalMessagePanel from "@/components/OriginalMessagePanel";
import ReviewChecklist from "@/components/ReviewChecklist";
import QuestionsPanel from "@/components/QuestionsPanel";
import NotIncludedPanel from "@/components/NotIncludedPanel";
import OtherNotesPanel from "@/components/OtherNotesPanel";
import ContradictionsPanel from "@/components/ContradictionsPanel";
import ExpectationsPanel from "@/components/ExpectationsPanel";
import DetailScorePanel from "@/components/DetailScorePanel";
import PriceGuidePanel from "@/components/PriceGuidePanel";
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
    maskedCount,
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
          backgroundColor: "#04140F",
          backgroundImage:
            "radial-gradient(ellipse 60% 45% at 18% 20%, rgba(47,125,87,0.16), transparent 60%)," +
            "radial-gradient(ellipse 55% 40% at 85% 30%, rgba(184,145,47,0.12), transparent 60%)," +
            "radial-gradient(ellipse 60% 45% at 25% 75%, rgba(184,145,47,0.1), transparent 60%)," +
            "radial-gradient(ellipse 55% 40% at 80% 85%, rgba(47,125,87,0.14), transparent 60%)",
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
        {maskedCount > 0 && (
          <p className="mt-3 rounded-lg border border-gold/40 bg-ivory/70 px-4 py-2 text-sm text-emerald/70 backdrop-blur-md">
            {maskedCount} private detail{maskedCount === 1 ? "" : "s"} hidden before sending.
          </p>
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

      {result?.noProjectRequestFound && (
        <div className="rounded-2xl border border-gold/40 bg-ivory/70 p-6 text-center shadow-[0_1px_2px_rgba(14,59,44,0.06),0_12px_32px_rgba(14,59,44,0.1)] backdrop-blur-md">
          <p className="font-display text-lg text-emerald">
            No project request was found in this message.
          </p>
          <p className="mt-2 text-sm text-emerald/70">
            Paste the part of the client&apos;s message that describes what
            they want built.
          </p>
        </div>
      )}

      {result && !result.noProjectRequestFound && (
        <>
          <GoldThreadConnector activeKey={activeId} />
          <div className="grid grid-cols-2 items-start gap-8">
            <div className="space-y-8">
              <OriginalMessagePanel
                text={analyzedMessage}
                vagueWords={result.vagueWords}
                negativeStatements={result.negativeStatements}
                activeHighlight={activeHighlight}
              />
              <DetailScorePanel points={result.points} />
              <PriceGuidePanel />
              <QuestionsPanel questions={result.questions} />
              <ReviewChecklist
                points={result.points}
                featureItems={result.featureItems}
                activeId={activeId}
                onActivate={handleActivate}
                onEditPoint={handleEditPoint}
                categories={["process"]}
                showHeader={false}
              />
              {result.contradictions.length > 0 && (
                <>
                  <div className="gold-rule opacity-60" />
                  <ContradictionsPanel contradictions={result.contradictions} />
                </>
              )}
              {result.otherNotes.length > 0 && (
                <>
                  <div className="gold-rule opacity-60" />
                  <OtherNotesPanel notes={result.otherNotes} />
                </>
              )}
            </div>
            <div className="space-y-8">
              <ReviewChecklist
                points={result.points}
                featureItems={result.featureItems}
                activeId={activeId}
                onActivate={handleActivate}
                onEditPoint={handleEditPoint}
                categories={["scope", "content", "constraints", "timeline"]}
              />
              <div className="gold-rule opacity-60" />
              <div className="flex min-h-[170px] flex-col rounded-2xl border border-gold/40 bg-ivory/70 p-6 shadow-[0_1px_2px_rgba(14,59,44,0.06),0_12px_32px_rgba(14,59,44,0.1),0_0_0_1px_rgba(184,145,47,0.05)] backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <p className="font-display text-sm uppercase tracking-[0.2em] text-[#6B4E16]">
                    Draft brief
                  </p>
                  <CopyButton
                    text={buildBriefText(result.points, result.featureItems, result.negativeStatements)}
                    label="Copy brief"
                  />
                </div>
                <p className="mt-3 text-sm text-emerald/60">
                  Copies the checklist above as plain text, ready to paste into an
                  email or proposal. Never includes the private price guide.
                </p>
              </div>
              {result.negativeStatements.length > 0 && (
                <>
                  <div className="gold-rule opacity-60" />
                  <NotIncludedPanel items={result.negativeStatements} />
                </>
              )}
              {result.expectations.length > 0 && (
                <>
                  <div className="gold-rule opacity-60" />
                  <ExpectationsPanel expectations={result.expectations} />
                </>
              )}
            </div>
          </div>
        </>
      )}
      </main>
    </>
  );
}
