"use client";

import { smoothstep, clamp01 } from "./colorUtils";

function Label({
  text,
  weight,
  style,
}: {
  text: string;
  weight: number;
  style: React.CSSProperties;
}) {
  if (weight <= 0.03) return null;
  return (
    <p
      className="absolute text-xs font-semibold uppercase tracking-[0.25em]"
      style={{ ...style, opacity: weight }}
    >
      {text}
    </p>
  );
}

export default function StrandLabels({
  progress,
  color,
}: {
  progress: number;
  color: string;
}) {
  // Plateau windows: fade in entering the chapter, hold, fade out leaving it.
  const splitWeight = clamp01(
    smoothstep(0.33, 0.42, progress) - smoothstep(0.58, 0.64, progress),
  );
  const sortedWeight = clamp01(
    smoothstep(0.7, 0.78, progress) - smoothstep(0.96, 1.0, progress),
  );

  return (
    <div className="pointer-events-none absolute inset-0">
      <Label
        text="What you built"
        weight={splitWeight}
        style={{ color, left: "62%", top: "30%" }}
      />
      <Label
        text="What the client meant"
        weight={splitWeight}
        style={{ color, left: "18%", top: "62%" }}
      />
      <Label
        text="Confirmed"
        weight={sortedWeight}
        style={{ color: "#2F7D57", left: "62%", top: "28%" }}
      />
      <Label
        text="Unclear"
        weight={sortedWeight}
        style={{ color: "#B8912F", left: "46%", top: "58%" }}
      />
      <Label
        text="Missing"
        weight={sortedWeight}
        style={{ color, left: "20%", top: "70%", opacity: 0.6 }}
      />
    </div>
  );
}
