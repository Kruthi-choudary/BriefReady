"use client";

import { useEffect, useRef, useState } from "react";
import type { AnalyzeResult, VerifiedPoint } from "./schema";
import { analyzeMessage } from "./api";
import { maskPII } from "./mask";

const STORAGE_KEY = "briefready:studio-state";

interface PersistedState {
  message: string;
  analyzedMessage: string;
  result: AnalyzeResult | null;
  maskedCount: number;
}

function loadPersisted(): PersistedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PersistedState) : null;
  } catch {
    return null;
  }
}

// Backs the Studio page's state with sessionStorage so navigating to "/" and
// back to "/studio" (two real routes, full unmount/remount) doesn't lose the
// pasted message or the analysis.
export function useBriefStudio() {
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
  const [maskedCount, setMaskedCount] = useState(0);
  const hydrated = useRef(false);

  useEffect(() => {
    // One-time hydration from sessionStorage after mount — sessionStorage
    // isn't available during SSR, so this can't be computed during render
    // without a hydration mismatch.
    const persisted = loadPersisted();
    if (persisted) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessage(persisted.message);
      setAnalyzedMessage(persisted.analyzedMessage);
      setResult(persisted.result);
      setMaskedCount(persisted.maskedCount ?? 0);
    }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    if (typeof window === "undefined") return;
    const data: PersistedState = { message, analyzedMessage, result, maskedCount };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [message, analyzedMessage, result, maskedCount]);

  // Accepts an optional override so a "try demo" button can fill the
  // textarea and analyze in one click without racing the async setMessage
  // — reading the just-set `message` state in the same tick would still
  // see the stale value.
  async function handleAnalyze(overrideText?: string) {
    const text = overrideText ?? message;
    if (overrideText !== undefined) setMessage(overrideText);
    setLoading(true);
    setError(null);
    try {
      // Mask contact PII in the browser, before anything leaves the
      // client — the server and the AI only ever see the masked text.
      const { maskedText, maskedCount: counts } = maskPII(text);
      const data = await analyzeMessage(maskedText);
      setResult(data);
      setAnalyzedMessage(maskedText);
      setMaskedCount(counts.emails + counts.phones);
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

  return {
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
  };
}
