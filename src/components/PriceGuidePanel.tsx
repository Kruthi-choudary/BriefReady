"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "briefready:price-guide";

interface PriceGuideState {
  rate: string;
  minHours: string;
  maxHours: string;
}

const DEFAULT_STATE: PriceGuideState = { rate: "", minHours: "", maxHours: "" };

export default function PriceGuidePanel() {
  const [state, setState] = useState<PriceGuideState>(DEFAULT_STATE);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setState(JSON.parse(raw));
    } catch {
      // ignore — this panel is a convenience, not load-bearing
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const rate = parseFloat(state.rate);
  const minHours = parseFloat(state.minHours);
  const maxHours = parseFloat(state.maxHours);
  const hasRange =
    Number.isFinite(rate) && Number.isFinite(minHours) && Number.isFinite(maxHours) && rate > 0;

  const low = hasRange ? rate * Math.min(minHours, maxHours) : null;
  const high = hasRange ? rate * Math.max(minHours, maxHours) : null;

  return (
    <div className="rounded-2xl border border-dashed border-gold/50 bg-ivory/70 p-6 shadow-[0_1px_2px_rgba(14,59,44,0.06),0_12px_32px_rgba(14,59,44,0.1),0_0_0_1px_rgba(184,145,47,0.05)] backdrop-blur-md">
      <p className="font-display text-sm uppercase tracking-[0.2em] text-[#6B4E16]">
        Price guide — private
      </p>
      <p className="mt-1 text-xs text-emerald/50">
        Only you see this. Never included in the copied brief or questions.
      </p>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <label className="text-xs text-emerald/60">
          Hourly rate
          <input
            type="number"
            min="0"
            value={state.rate}
            onChange={(e) => setState((s) => ({ ...s, rate: e.target.value }))}
            placeholder="e.g. 500"
            className="mt-1 w-full rounded-lg border border-gold/40 bg-ivory px-2 py-1.5 text-sm text-emerald outline-none focus:border-gold"
          />
        </label>
        <label className="text-xs text-emerald/60">
          Min hours
          <input
            type="number"
            min="0"
            value={state.minHours}
            onChange={(e) => setState((s) => ({ ...s, minHours: e.target.value }))}
            placeholder="e.g. 20"
            className="mt-1 w-full rounded-lg border border-gold/40 bg-ivory px-2 py-1.5 text-sm text-emerald outline-none focus:border-gold"
          />
        </label>
        <label className="text-xs text-emerald/60">
          Max hours
          <input
            type="number"
            min="0"
            value={state.maxHours}
            onChange={(e) => setState((s) => ({ ...s, maxHours: e.target.value }))}
            placeholder="e.g. 35"
            className="mt-1 w-full rounded-lg border border-gold/40 bg-ivory px-2 py-1.5 text-sm text-emerald outline-none focus:border-gold"
          />
        </label>
      </div>

      <div className="mt-4 rounded-lg bg-sage/40 p-3 text-center">
        {hasRange ? (
          <p className="font-display text-lg text-emerald">
            {low!.toLocaleString()} – {high!.toLocaleString()}
          </p>
        ) : (
          <p className="text-sm text-emerald/50">Enter a rate and hours to see a range.</p>
        )}
      </div>
      <p className="mt-2 text-xs italic text-emerald/50">
        Suggestion only, not a quote. Missing details can change it.
      </p>
    </div>
  );
}
