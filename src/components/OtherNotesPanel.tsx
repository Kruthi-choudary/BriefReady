export default function OtherNotesPanel({ notes }: { notes: string[] }) {
  if (notes.length === 0) return null;

  return (
    <div className="rounded-2xl border border-gold/40 bg-ivory/70 p-6 shadow-[0_1px_2px_rgba(14,59,44,0.06),0_12px_32px_rgba(14,59,44,0.1),0_0_0_1px_rgba(184,145,47,0.05)] backdrop-blur-md">
      <p className="font-display text-sm uppercase tracking-[0.2em] text-[#6B4E16]">
        Other notes
      </p>
      <p className="mt-1 text-xs text-emerald/50">
        Sentences from the message that didn&apos;t fit a category above —
        kept here so nothing gets silently lost.
      </p>
      <ul className="mt-4 space-y-2">
        {notes.map((note, i) => (
          <li key={i} className="text-sm text-emerald/70">
            &ldquo;{note}&rdquo;
          </li>
        ))}
      </ul>
    </div>
  );
}
