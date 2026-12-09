import { Component, signal } from "@angular/core";
import {
  JsTable,
  type JsTableCell,
  type JsTableCellClickEvent,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-table",
  standalone: true,
  imports: [JsTable],
  template: `
    <div class="pg-stack">
      @if (lastCell()) {
        <p class="pg-hint" role="status" aria-live="polite">
          Clicked interactive table cell: <strong>{{ lastCell() }}</strong>
        </p>
      }

      <div class="pg-card">
        <h3>Light Table (Striped, Hover, V-Lines, Row Headers, Sticky First Col, Cell Themes &amp; Interactive Cells)</h3>
        <js-table
          caption="Component Readiness Matrix (Batch 2A–2D)"
          [rows]="tableLightRows"
          [headerRowCount]="1"
          [headerColCount]="1"
          [leftColSticky]="true"
          [striped]="true"
          [hover]="true"
          [vLines]="true"
          [parseMarkdown]="true"
          (cellClick)="onCellClick($event)"
        />
      </div>

      <div class="pg-card pg-dark-card">
        <h3>Dark Theme Table (Compact Padding, Right-Aligned Metrics)</h3>
        <js-table
          caption="Bundle Snapshot (Dark Theme)"
          [rows]="tableDarkRows"
          [dark]="true"
          [striped]="true"
          [hover]="true"
          padding="sm"
          [parseMarkdown]="true"
          (cellClick)="onCellClick($event)"
        />
      </div>
    </div>
  `,
})
export class DemoJsTable {
  readonly lastCell = signal("");

  readonly tableLightRows: (string | number | JsTableCell)[][] = [
    [
      "Component",
      "Batch",
      { label: "Status", align: "c" },
      { label: "WCAG AA", align: "c" },
      { label: "Action", align: "r" },
    ],
    [
      { label: "*JsNavItem*", icon: "check", iconBG: true },
      "2A",
      { label: "Complete", theme: "green", align: "c" },
      { label: "Verified", theme: "blue", align: "c" },
      { label: "Inspect", button: true, align: "r" },
    ],
    [
      { label: "*JsBtnSplit*", icon: "list-ul" },
      "2B",
      { label: "Complete", theme: "green", align: "c" },
      { label: "Verified", theme: "blue", align: "c" },
      { label: "Docs", linkExt: "https://angular.dev", align: "r" },
    ],
    [
      { label: "*JsTable*", icon: "table-cells" },
      "2C",
      { label: "Complete", theme: "yellow", align: "c" },
      { label: "Verified", theme: "blue", align: "c" },
      { label: "Inspect", button: true, align: "r" },
    ],
    [
      { label: "*JsForm*", icon: "alert" },
      "2D",
      { label: "Complete", theme: "grey", align: "c" },
      { label: "Verified", theme: "muted", align: "c" },
      { label: "Next", button: true, align: "r" },
    ],
  ];

  readonly tableDarkRows: (string | number | JsTableCell)[][] = [
    [
      "Artifact",
      { label: "Format", align: "c" },
      { label: "Status", align: "c" },
      { label: "Notes", align: "r" },
    ],
    [
      "fesm2022/steelmasterj-js-components-angular.mjs",
      { label: "APF / ESM", align: "c" },
      { label: "Tree-shakeable", theme: "green", align: "c" },
      { label: "Angular 21 Signals", align: "r" },
    ],
    [
      "style.css",
      { label: "Vanilla CSS", align: "c" },
      { label: "Zero Sass", theme: "blue", align: "c" },
      { label: "--js-* tokens", align: "r" },
    ],
  ];

  onCellClick(e: JsTableCellClickEvent): void {
    this.lastCell.set(String(e.cell?.label ?? "(cell)"));
  }
}
