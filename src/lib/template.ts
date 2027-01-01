// The fixed brief template. The AI classifies evidence against these
// exact points — it never invents new ones. This is what keeps the brief
// bounded to a known, explainable checklist instead of an open-ended list
// the model could pad or drift.
export type TemplatePointId =
  | "deliverable"
  | "pages"
  | "features"
  | "written_content"
  | "visual_style"
  | "deadline"
  | "budget"
  | "review_rounds"
  | "hosting_domain"
  | "definition_of_done"
  | "approver";

export type TemplateCategory =
  | "scope"
  | "content"
  | "constraints"
  | "timeline"
  | "process";

export interface TemplatePoint {
  id: TemplatePointId;
  category: TemplateCategory;
  label: string;
  hint: string;
}

export const TEMPLATE_POINTS: TemplatePoint[] = [
  {
    id: "deliverable",
    category: "scope",
    label: "What is being built",
    hint: "The kind of site, app, or deliverable the client is asking for, in their own words.",
  },
  {
    id: "pages",
    category: "scope",
    label: "Pages or sections",
    hint: "How many pages, sections, or distinct screens are expected.",
  },
  {
    id: "features",
    category: "scope",
    label: "Core features requested",
    hint: "Specific functionality asked for, such as forms, payments, galleries, or search. Each distinct feature is tracked as its own item below.",
  },
  {
    id: "written_content",
    category: "content",
    label: "Who writes the content",
    hint: "Who provides the actual text/copy for the site.",
  },
  {
    id: "visual_style",
    category: "content",
    label: "Visual style preference",
    hint: "Visual direction, tone, or brand references the client gave.",
  },
  {
    id: "deadline",
    category: "timeline",
    label: "Launch or deadline date",
    hint: "A specific date or concrete event the site must be ready for.",
  },
  {
    id: "budget",
    category: "constraints",
    label: "Budget or price expectation",
    hint: "Any number, range, or price sensitivity the client mentioned.",
  },
  {
    id: "review_rounds",
    category: "timeline",
    label: "Review and feedback rounds",
    hint: "How many rounds of feedback, and the turnaround for each.",
  },
  {
    id: "hosting_domain",
    category: "process",
    label: "Hosting and domain ownership",
    hint: "Who owns the domain, hosting account, and upkeep after launch.",
  },
  {
    id: "definition_of_done",
    category: "process",
    label: "Definition of done",
    hint: "What specifically counts as the project being finished.",
  },
  {
    id: "approver",
    category: "process",
    label: "Who gives final approval",
    hint: "Who signs off that the delivered work is accepted.",
  },
];

export const TEMPLATE_POINT_IDS = TEMPLATE_POINTS.map((p) => p.id) as [
  TemplatePointId,
  ...TemplatePointId[],
];

// The four points that must be Confirmed before quoting — the rest are
// good to have but don't block a quote.
export const READY_TO_QUOTE_GATING_IDS: TemplatePointId[] = [
  "deliverable",
  "pages",
  "features",
  "deadline",
  "definition_of_done",
];

export function templatePoint(id: TemplatePointId): TemplatePoint {
  const point = TEMPLATE_POINTS.find((p) => p.id === id);
  if (!point) throw new Error(`Unknown template point id: ${id}`);
  return point;
}
