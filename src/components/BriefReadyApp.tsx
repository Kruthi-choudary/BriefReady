"use client";

import { useEffect, useRef, useState } from "react";
import type { AnalyzeResult, VerifiedPoint } from "@/lib/schema";
import { analyzeMessage } from "@/lib/api";
import { buildBriefText } from "@/lib/brief-text";
import { useSmoothScroll } from "@/lib/motion/useSmoothScroll";
import LandingExperience from "./landing/LandingExperience";
import OriginalMessagePanel from "./OriginalMessagePanel";
import ReviewChecklist from "./ReviewChecklist";
import QuestionsPanel from "./QuestionsPanel";
import CopyButton from "./CopyButton";

export default function BriefReadyApp() {
  const [message, setMessage] = useState("");
  const [analyzedMessage, setAnalyzedMessage] = useState("");
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeHighlight, setActiveHighlight] = useState<{
    start: number;
    end: number;
  } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scroll = useSmoothScroll();
  const justAnalyzedRef = useRef(false);

  useEffect(() => {
    if (!justAnalyzedRef.current) return;
    justAnalyzedRef.current = false;
    scroll.scrollToSelector("#results");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  async function handleAnalyze() {
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeMessage(message);
      justAnalyzedRef.current = true;
      setResult(data);
      setAnalyzedMessage(message);
      setActiveId(null);
      setActiveHighlight(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function handleActivate(id: string, range: { start: number; end: number } | null) {
    const isSame = activeId === id;
    setActiveId(isSame ? null : id);
    setActiveHighlight(isSame ? null : range);
  }

  function handleEditPoint(id: VerifiedPoint["id"], updates: Partial<VerifiedPoint>) {
    if (!result) return;
    setResult({
      ...result,
      points: result.points.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    });
  }

  const resultsContent = (error || result) && (
    <>
      {error && (
        <p className="mb-6 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
      )}
      {result?.usedFallback && (
        <p className="mb-6 rounded-lg border border-gold bg-gold-light/40 px-4 py-2 text-sm text-emerald">
          The AI model was unavailable, so this brief was built with a simpler
          rule-based fallback
          {result.fallbackReason ? `: ${result.fallbackReason}` : "."} Review it
          carefully.
        </p>
      )}

      {result && (
        <>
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
            <div className="rounded-2xl border border-gold/40 bg-white/70 p-6">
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
    </>
  );

  return (
    <LandingExperience
      value={message}
      onChange={setMessage}
      onAnalyze={handleAnalyze}
      loading={loading}
      textareaRef={textareaRef}
      scroll={scroll}
      results={resultsContent}
    />
  );
}
