import { Component, computed, effect, input, signal } from "@angular/core";
import {
  JsPanel,
  JsSlotDirective,
  JsTable,
  JsTabs,
  type JsTabItem,
  type JsTableRow,
} from "@steelmasterj/js-components-angular";
import type { ComponentDocEntry } from "../data/docs-types";

@Component({
  selector: "pg-api-reference-section",
  standalone: true,
  imports: [JsPanel, JsTable, JsTabs, JsSlotDirective],
  template: `
    <js-panel
      as="section"
      [headingLevel]="2"
      title="Inputs, Outputs & API Reference"
      icon="list-ul"
      [scroll]="false"
      height="auto"
    >
      <js-tabs
        [(value)]="activeTab"
        [items]="tabItems()"
        align="start"
        [ariaLabel]="doc().name + ' API reference tabs'"
      >
        <ng-template jsSlot="tab-inputs">
          <js-table
            [caption]="doc().name + ' Inputs & Models (' + doc().inputs.length + ')'"
            [rows]="inputRows()"
            [headerRowCount]="1"
            [striped]="true"
            [hover]="true"
            padding="sm"
          />
        </ng-template>

        @if (doc().outputs.length) {
          <ng-template jsSlot="tab-outputs">
            <js-table
              [caption]="doc().name + ' Outputs'"
              [rows]="outputRows()"
              [headerRowCount]="1"
              [striped]="true"
              [hover]="true"
              padding="sm"
            />
          </ng-template>
        }

        @if (doc().slots.length) {
          <ng-template jsSlot="tab-slots">
            <js-table
              [caption]="doc().name + ' Content Projection & Template Slots'"
              [rows]="slotRows()"
              [headerRowCount]="1"
              [striped]="true"
              [hover]="true"
              padding="sm"
            />
          </ng-template>
        }
      </js-tabs>
    </js-panel>
  `,
})
export class ApiReferenceSectionComponent {
  readonly doc = input.required<ComponentDocEntry>();
  protected readonly activeTab = signal<number | string | null>("inputs");

  protected readonly inputRows = computed<JsTableRow[]>(() => [
    ["Input / Model", "Type", "Default", "Description"],
    ...this.doc().inputs.map((i) => [i.name, i.type, i.defaultVal, i.description]),
  ]);

  protected readonly outputRows = computed<JsTableRow[]>(() => [
    ["Output", "Payload", "Description"],
    ...this.doc().outputs.map((o) => [o.name, o.payload, o.description]),
  ]);

  protected readonly slotRows = computed<JsTableRow[]>(() => [
    ["Slot / Selector", "Description"],
    ...this.doc().slots.map((s) => [s.name, s.description]),
  ]);

  protected readonly tabItems = computed<JsTabItem[]>(() => {
    const tabs: JsTabItem[] = [
      { id: "inputs", label: "Inputs & Models", badge: this.doc().inputs.length },
    ];
    if (this.doc().outputs.length) {
      tabs.push({ id: "outputs", label: "Outputs", badge: this.doc().outputs.length });
    }
    if (this.doc().slots.length) {
      tabs.push({ id: "slots", label: "Slots", badge: this.doc().slots.length });
    }
    return tabs;
  });

  constructor() {
    effect(() => {
      this.doc().slug;
      this.activeTab.set("inputs");
    });
  }
}
