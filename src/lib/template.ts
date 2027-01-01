// The fixed 10-point brief template. The AI classifies evidence against these
// exact points — it never invents new ones. This is what keeps the brief
// bounded to a known, explainable checklist instead of an open-ended list
// the model could pad or drift.
export type TemplatePointId =
  | "deliverable_type"
  | "deliverable_scope"
  | "feature_list"
  | "feature_content_mgmt"
  | "constraint_budget"
  | "constraint_style"
  | "date_launch"
  | "date_feedback"
  | "resp_content"
  | "resp_hosting";

export type TemplateCategory =
  | "deliverables"
  | "features"
  | "constraints"
  | "dates"
  | "responsibilities";

export interface TemplatePoint {
  id: TemplatePointId;
  category: TemplateCategory;
  label: string;
  hint: string;
}

export const TEMPLATE_POINTS: TemplatePoint[] = [
  {
    id: "deliverable_type",
    category: "deliverables",
    label: "What is being built",
    hint: "The kind of site or product requested (e.g. a website, a booking page, an online store).",
  },
  {
    id: "deliverable_scope",
    category: "deliverables",
    label: "Pages or sections",
    hint: "How many pages, sections, or distinct screens are expected.",
  },
  {
    id: "feature_list",
    category: "features",
    label: "Core features requested",
    hint: "Specific functionality asked for, such as forms, payments, galleries, or search.",
  },
  {
    id: "feature_content_mgmt",
    category: "features",
    label: "Content updates after launch",
    hint: "Whether the client needs to edit the site themselves after it ships.",
  },
  {
    id: "constraint_budget",
    category: "constraints",
    label: "Budget or price expectation",
    hint: "Any number, range, or price sensitivity the client mentioned.",
  },
  {
    id: "constraint_style",
    category: "constraints",
    label: "Style or brand preference",
    hint: "Visual direction, tone, or brand references the client gave.",
  },
  {
    id: "date_launch",
    category: "dates",
    label: "Launch or deadline date",
    hint: "A specific date or concrete event the site must be ready for.",
  },
  {
    id: "date_feedback",
    category: "dates",
    label: "Revision and feedback turnaround",
    hint: "How review rounds or feedback timing will work.",
  },
  {
    id: "resp_content",
    category: "responsibilities",
    label: "Who supplies content",
    hint: "Who provides text, photos, logos, or other raw material.",
  },
  {
    id: "resp_hosting",
    category: "responsibilities",
    label: "Hosting, domain and maintenance",
    hint: "Who owns the domain, hosting account, and upkeep after launch.",
  },
];

export const TEMPLATE_POINT_IDS = TEMPLATE_POINTS.map((p) => p.id) as [
  TemplatePointId,
  ...TemplatePointId[],
];

export function templatePoint(id: TemplatePointId): TemplatePoint {
  const point = TEMPLATE_POINTS.find((p) => p.id === id);
  if (!point) throw new Error(`Unknown template point id: ${id}`);
  return point;
}
