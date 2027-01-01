"use client";

import { useState } from "react";

export default function CopyButton({
  text,
  label = "Copy",
}: {
  text: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="rounded-full border border-gold px-4 py-1.5 text-sm font-medium text-emerald transition-colors hover:bg-gold-light cursor-pointer"
    >
      {copied ? "Copied" : label}
    </button>
  );
}
