import type { Type } from "@angular/core";

export interface ApiInputDoc {
  name: string;
  type: string;
  defaultVal: string;
  description: string;
}

export interface ApiOutputDoc {
  name: string;
  payload: string;
  description: string;
}

export interface ApiSlotDoc {
  name: string;
  description: string;
}

export interface ComponentDocEntry {
  name: string;
  selector: string;
  slug: string;
  category: "foundation" | "navigation" | "layout" | "forms";
  categoryLabel: string;
  icon: string;
  summary: string;
  description: string;
  importSnippet: string;
  usageSnippet: string;
  accessibilityNotes: string[];
  inputs: ApiInputDoc[];
  outputs: ApiOutputDoc[];
  slots: ApiSlotDoc[];
  demoComponent: Type<unknown>;
}
