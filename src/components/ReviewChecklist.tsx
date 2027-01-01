"use client";

import type { VerifiedPoint } from "@/lib/schema";
import { TEMPLATE_POINTS, TemplateCategory } from "@/lib/template";
import PointCard from "./PointCard";

const CATEGORY_ORDER: TemplateCategory[] = [
  "deliverables",
  "features",
  "constraints",
  "dates",
  "responsibilities",
];

const CATEGORY_LABEL: Record<TemplateCategory, string> = {
  deliverables: "Deliverables",
  features: "Features",
  constraints: "Constraints",
  dates: "Dates",
  responsibilities: "Responsibilities",
};

export default function ReviewChecklist({
  points,
  activeId,
  onActivate,
  onEditPoint,
}: {
  points: VerifiedPoint[];
  activeId: string | null;
  onActivate: (id: string, range: { start: number; end: number } | null) => void;
  onEditPoint: (id: VerifiedPoint["id"], updates: Partial<VerifiedPoint>) => void;
}) {
  return (
    <div className="h-full space-y-6 overflow-y-auto scrollbar-thin pr-2">
      <p className="font-display text-sm uppercase tracking-[0.2em] text-gold">
        02 — Editable brief
      </p>
      {CATEGORY_ORDER.map((cat) => {
        const pointIds = TEMPLATE_POINTS.filter((p) => p.category === cat).map((p) => p.id);
        const catPoints = points.filter((p) => pointIds.includes(p.id));
        if (catPoints.length === 0) return null;
        return (
          <div key={cat}>
            <h3 className="mb-2 font-display text-xl text-emerald">
              {CATEGORY_LABEL[cat]}
            </h3>
            <div className="space-y-3">
              {catPoints.map((point) => (
                <PointCard
                  key={point.id}
                  point={point}
                  isActive={activeId === point.id}
                  onActivate={() =>
                    onActivate(
                      point.id,
                      point.highlightStart != null && point.highlightEnd != null
                        ? { start: point.highlightStart, end: point.highlightEnd }
                        : null,
                    )
                  }
                  onEdit={(updates) => onEditPoint(point.id, updates)}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
