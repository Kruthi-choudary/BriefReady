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
  categories = CATEGORY_ORDER,
  showHeader = true,
}: {
  points: VerifiedPoint[];
  featureItems: VerifiedFeatureItem[];
  activeId: string | null;
  onActivate: (id: string, range: { start: number; end: number } | null) => void;
  onEditPoint: (id: VerifiedPoint["id"], updates: Partial<VerifiedPoint>) => void;
  // Lets the two halves of the checklist render in different columns (for
  // balancing the page layout) while still sharing one "02" header.
  categories?: TemplateCategory[];
  showHeader?: boolean;
}) {
  const visibleCategories = categories
    .map((cat) => ({
      cat,
      catPoints: points.filter((p) =>
        TEMPLATE_POINTS.filter((tp) => tp.category === cat)
          .map((tp) => tp.id)
          .includes(p.id),
      ),
    }))
    .filter(({ catPoints }) => catPoints.length > 0);

  return (
    <div className="h-full space-y-8 overflow-y-auto scrollbar-thin pr-2">
      {showHeader && (
        <p className="font-display text-sm uppercase tracking-[0.2em] text-gold">
          02 — Editable brief
        </p>
      )}
      {visibleCategories.map(({ cat, catPoints }, index) => {
        return (
          <div key={cat}>
            {/* A faint rule above every category after the first so the
                sections read as distinct groups, not one long list. */}
            {index > 0 && <div className="gold-rule mb-8 opacity-60" />}
            <h3 className="mb-3 font-display text-xl text-ivory">
              {CATEGORY_LABEL[cat]}
            </h3>
            <div className="space-y-4">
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
