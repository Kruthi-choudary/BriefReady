"use client";

import type { VerifiedFeatureItem, VerifiedPoint } from "@/lib/schema";
import { TEMPLATE_POINTS, TemplateCategory } from "@/lib/template";
import PointCard from "./PointCard";
import FeatureChecklistCard from "./FeatureChecklistCard";

const CATEGORY_ORDER: TemplateCategory[] = [
  "scope",
  "content",
  "constraints",
  "timeline",
  "process",
];

const CATEGORY_LABEL: Record<TemplateCategory, string> = {
  scope: "Scope",
  content: "Content",
  constraints: "Constraints",
  timeline: "Timeline",
  process: "Process",
};

export default function ReviewChecklist({
  points,
  featureItems,
  activeId,
  onActivate,
  onEditPoint,
}: {
  points: VerifiedPoint[];
  featureItems: VerifiedFeatureItem[];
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
            <h3 className="mb-2 font-display text-xl text-ivory">
              {CATEGORY_LABEL[cat]}
            </h3>
            <div className="space-y-3">
              {catPoints.map((point) =>
                point.id === "features" ? (
                  <FeatureChecklistCard key={point.id} items={featureItems} />
                ) : (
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
                ),
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
