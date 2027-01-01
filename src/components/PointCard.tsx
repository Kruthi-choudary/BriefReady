"use client";

import { useState } from "react";
import type { PointStatus, VerifiedPoint } from "@/lib/schema";
import { templatePoint } from "@/lib/template";
import StatusPill from "./StatusPill";

const STATUS_OPTIONS: PointStatus[] = ["confirmed", "unclear", "missing"];

export default function PointCard({
  point,
  isActive,
  onActivate,
  onEdit,
}: {
  point: VerifiedPoint;
  isActive: boolean;
  onActivate: () => void;
  onEdit: (updates: Partial<VerifiedPoint>) => void;
}) {
  const tp = templatePoint(point.id);
  const [editing, setEditing] = useState(false);
  const [draftStatus, setDraftStatus] = useState<PointStatus>(point.status);
  const [draftQuote, setDraftQuote] = useState(point.quote ?? "");
  const [draftNote, setDraftNote] = useState(point.note);

  function save() {
    onEdit({
      status: draftStatus,
      quote: draftQuote.trim() ? draftQuote.trim() : null,
      note: draftNote,
      source: "user",
      quoteVerified: false,
      demotedFromConfirmed: false,
      highlightStart: null,
      highlightEnd: null,
    });
    setEditing(false);
  }

  return (
    <div
      className={`rounded-2xl border bg-white/70 p-5 shadow-sm transition-all ${
        isActive ? "border-emerald ring-2 ring-emerald/30" : "border-gold/30"
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg text-emerald">{tp.label}</p>
          <p className="text-xs uppercase tracking-wide text-emerald/50">
            {tp.category}
          </p>
        </div>
        <StatusPill status={point.status} />
      </div>

      {!editing ? (
        <>
          {point.quote ? (
            <button
              type="button"
              id={isActive ? "thread-target-point" : undefined}
              onClick={onActivate}
              className="mb-2 block w-full cursor-pointer rounded-lg bg-sage/60 p-3 text-left text-sm italic text-emerald hover:bg-sage cursor-pointer"
            >
              &ldquo;{point.quote}&rdquo;
            </button>
          ) : (
            <p className="mb-2 rounded-lg border border-dashed border-emerald/30 p-3 text-sm text-emerald/50">
              {tp.hint}
            </p>
          )}
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-emerald/70">
              {point.note}
              {point.source === "user" && (
                <span className="ml-2 font-medium text-gold">Added by you</span>
              )}
            </p>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="shrink-0 text-xs font-medium text-emerald/60 underline underline-offset-2 hover:text-emerald cursor-pointer"
            >
              Edit
            </button>
          </div>
        </>
      ) : (
        <div className="space-y-2">
          <select
            value={draftStatus}
            onChange={(e) => setDraftStatus(e.target.value as PointStatus)}
            className="w-full rounded-lg border border-gold/50 bg-white px-3 py-2 text-sm"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === "confirmed" ? "Confirmed" : s === "unclear" ? "Unclear" : "To be confirmed"}
              </option>
            ))}
          </select>
          <textarea
            value={draftQuote}
            onChange={(e) => setDraftQuote(e.target.value)}
            placeholder="Supporting quote or note from the client (optional)"
            rows={2}
            className="w-full rounded-lg border border-gold/50 bg-white px-3 py-2 text-sm"
          />
          <textarea
            value={draftNote}
            onChange={(e) => setDraftNote(e.target.value)}
            placeholder="Your own note"
            rows={2}
            className="w-full rounded-lg border border-gold/50 bg-white px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={save}
              className="rounded-full bg-emerald px-4 py-1.5 text-sm font-medium text-ivory cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-full border border-emerald/30 px-4 py-1.5 text-sm font-medium text-emerald/70 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
