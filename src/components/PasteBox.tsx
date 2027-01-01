"use client";

import { SAMPLES } from "@/lib/samples";

const MAX_LEN = 8000;

export default function PasteBox({
  value,
  onChange,
  onAnalyze,
  loading,
}: {
  value: string;
  onChange: (v: string) => void;
  onAnalyze: (overrideText?: string) => void;
  loading: boolean;
}) {
  return (
    <div className="rounded-2xl border border-gold/40 bg-ivory/70 p-6 shadow-[0_1px_2px_rgba(14,59,44,0.06),0_12px_32px_rgba(14,59,44,0.1),0_0_0_1px_rgba(184,145,47,0.05)] backdrop-blur-md">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-[#6B4E16]">
          Paste the client&apos;s message
        </p>
        <span className="text-xs text-emerald/50">
          {value.length} / {MAX_LEN}
        </span>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, MAX_LEN))}
        rows={6}
        placeholder="Paste the first request exactly as the client sent it..."
        className="w-full resize-none rounded-xl border border-gold/30 bg-ivory p-4 text-base leading-relaxed text-emerald outline-none focus:border-gold"
      />
      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-2">
          {SAMPLES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onChange(s.text)}
              className="rounded-full border border-emerald/20 px-3 py-1 text-xs font-medium text-emerald/70 hover:border-gold hover:text-emerald cursor-pointer"
            >
              {s.title}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => onAnalyze(SAMPLES[0].text)}
            disabled={loading}
            className="rounded-full border-2 border-gold bg-gold-light/40 px-6 py-2.5 text-sm font-semibold tracking-wide text-[#6B4E16] transition-opacity hover:bg-gold-light/60 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            Try demo
          </button>
          <button
            type="button"
            onClick={() => onAnalyze()}
            disabled={loading || !value.trim()}
            className="rounded-full bg-emerald px-6 py-2.5 text-sm font-semibold tracking-wide text-ivory transition-opacity disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            {loading ? "Reading..." : "Build the brief"}
          </button>
        </div>
      </div>
    </div>
  );
}
