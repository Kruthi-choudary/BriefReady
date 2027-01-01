"use client";

import { motion } from "framer-motion";
import type { RefObject } from "react";
import { SAMPLES } from "@/lib/samples";

const MAX_LEN = 8000;

export default function DeskPasteBox({
  value,
  onChange,
  onAnalyze,
  loading,
  textareaRef,
}: {
  value: string;
  onChange: (v: string) => void;
  onAnalyze: () => void;
  loading: boolean;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
}) {
  const canSubmit = !loading && value.trim().length > 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 80 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="relative mx-auto w-[640px] max-w-full -rotate-1"
    >
      {/* Gold clip */}
      <div className="gold-tape absolute left-1/2 top-[-18px] z-10 h-9 w-28 -translate-x-1/2 rounded-sm" />

      <div
        className="paper-shadow rounded-sm border border-gold/30 bg-ivory p-8 pt-10"
        style={{
          backgroundImage:
            "repeating-linear-gradient(transparent, transparent 35px, rgba(14,59,44,0.12) 36px)",
        }}
      >
        <p className="mb-3 font-hand text-xl text-emerald/70">
          Paste the client&apos;s message here...
        </p>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, MAX_LEN))}
          rows={6}
          placeholder="&ldquo;Hello, we run coaching classes and want a website...&rdquo;"
          className="w-full resize-none bg-transparent font-hand text-xl leading-[36px] text-emerald outline-none placeholder:text-emerald/30"
        />
        <div className="mt-2 flex items-center justify-between">
          <span className="font-sans text-xs text-emerald/40">
            {value.length} / {MAX_LEN}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {SAMPLES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onChange(s.text)}
              style={{ rotate: `${i % 2 === 0 ? -3 : 2}deg` }}
              className="gold-tape rounded-sm px-3 py-1 font-hand text-sm text-emerald shadow-sm transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              {s.title}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <motion.button
          type="button"
          onClick={onAnalyze}
          disabled={loading || !value.trim()}
          whileHover={canSubmit ? { scale: 1.04 } : undefined}
          whileTap={canSubmit ? { scale: 0.97 } : undefined}
          className={`relative flex h-28 w-28 items-center justify-center rounded-full border-4 text-center font-display text-sm font-semibold uppercase tracking-wide cursor-pointer disabled:cursor-not-allowed ${
            canSubmit
              ? "border-gold-light text-ivory shadow-[0_10px_30px_rgba(184,145,47,0.45)]"
              : "border-ivory/15 text-ivory/30 shadow-none"
          }`}
          style={{
            background: canSubmit
              ? "radial-gradient(circle at 35% 30%, #cda646, #b8912f 55%, #8a6a1f 100%)"
              : "rgba(251, 248, 240, 0.06)",
          }}
        >
          {loading ? "Reading..." : "Build the Brief"}
        </motion.button>
      </div>
    </motion.div>
  );
}
