import { formsDocs } from "./docs-forms";
import { foundationDocs } from "./docs-foundation";
import { layoutDocs } from "./docs-layout";
import { navigationDocs } from "./docs-navigation";
import type { ComponentDocEntry } from "./docs-types";

export interface ComponentCategory {
  id: "foundation" | "navigation" | "layout" | "forms";
  label: string;
  shortLabel: string;
  icon: string;
  description: string;
}

export const COMPONENT_CATEGORIES: ComponentCategory[] = [
  {
    id: "foundation",
    label: "Foundation & Feedback",
    shortLabel: "Core",
    icon: "info-circle",
    description: "Icons, safe inline markdown, alerts, toasts, modals, and tabs.",
  },
  {
    id: "navigation",
    label: "Navigation & Menus",
    shortLabel: "Nav",
    icon: "list-ul",
    description:
      "Buttons, links, split groups, vertical lists, popovers, and NavItem sub-primitives.",
  },
  {
    id: "layout",
    label: "Layout & Data",
    shortLabel: "Layout",
    icon: "table-cells",
    description:
      "Semantic panels, collapsible accordions, searchable directories, page headers, and data tables.",
  },
  {
    id: "forms",
    label: "Forms & Inputs",
    shortLabel: "Forms",
    icon: "check-circle",
    description:
      "Unified inputs, combobox/select, checkboxes, radios, and multi-step wizards.",
  },
];

export const COMPONENT_DOCS: ComponentDocEntry[] = [
  ...foundationDocs,
  ...navigationDocs,
  ...layoutDocs,
  ...formsDocs,
];

const DOCS_BY_SLUG = new Map(COMPONENT_DOCS.map((doc) => [doc.slug, doc]));

export function getComponentDoc(slug: string): ComponentDocEntry | null {
  return DOCS_BY_SLUG.get(String(slug || "")) || null;
}

export function getAdjacentDocs(slug: string): {
  prev: ComponentDocEntry | null;
  next: ComponentDocEntry | null;
} {
  const index = COMPONENT_DOCS.findIndex((doc) => doc.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? COMPONENT_DOCS[index - 1] : null,
    next: index < COMPONENT_DOCS.length - 1 ? COMPONENT_DOCS[index + 1] : null,
  };
}

export function getComponentsByCategory() {
  return COMPONENT_CATEGORIES.map((cat) => ({
    ...cat,
    items: COMPONENT_DOCS.filter((doc) => doc.category === cat.id),
  }));
}
