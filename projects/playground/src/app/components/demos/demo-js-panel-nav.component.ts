import { Component, signal } from "@angular/core";
import {
  JsPanelNav,
  type JsNavItemData,
  type JsNavSelectEvent,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-panel-nav",
  standalone: true,
  imports: [JsPanelNav],
  template: `
    <div class="pg-stack">
      @if (lastSelect()) {
        <p class="pg-hint" role="status" aria-live="polite">
          Selected navigation item: <strong>{{ lastSelect() }}</strong>
        </p>
      }

      <div class="pg-card">
        <h3>Searchable + View Switcher (List / Thumb Grid) + Load All Limit (4 of 6 shown initially)</h3>
        <js-panel-nav
          ariaLabel="Library modules"
          [menu]="true"
          [search]="true"
          itemUnits="modules"
          layout="cols-3"
          [itemsLimit]="4"
          [parseMarkdown]="true"
          [items]="panelNavItems"
          (itemSelect)="onSelect($event)"
        />
      </div>

      <div class="pg-card">
        <h3>Grouped Navigation (groupLabelShowCount + groupLabelsLeft + cols-2)</h3>
        <js-panel-nav
          ariaLabel="Grouped components"
          [grouped]="true"
          groupBy="category"
          [groupLabelShowCount]="true"
          [groupLabelsLeft]="true"
          layout="cols-2"
          [items]="panelNavGroupedItems"
          (itemSelect)="onSelect($event)"
        />
      </div>

      <div class="pg-card">
        <h3>Circle Icon Mode + Custom <code>[js-empty]</code> Slot</h3>
        <div class="pg-stack">
          <js-panel-nav
            ariaLabel="Quick circle actions"
            [circle]="true"
            layout="row"
            theme="lightblue"
            [items]="circleItems"
            (itemSelect)="onSelect($event)"
          />
          <js-panel-nav
            ariaLabel="Empty filter demo"
            [items]="[]"
            itemUnits="results"
            emptySize="sm"
          >
            <span js-empty>No matching results found — try clearing your active filters.</span>
          </js-panel-nav>
        </div>
      </div>
    </div>
  `,
})
export class DemoJsPanelNav {
  readonly lastSelect = signal("");

  readonly panelNavItems: JsNavItemData[] = [
    { label: "NavItem", subLabel: "Core interactive pill", icon: "check", img: "", notifyCount: 3, button: "button" },
    { label: "Modal", subLabel: "Accessible dialog", icon: "bell", button: "button" },
    { label: "Tabs", subLabel: "WAI-ARIA tablist", icon: "table-cells", button: "button" },
    { label: "Table", subLabel: "Semantic data grid", icon: "list-ul", button: "button" },
    { label: "Panel", subLabel: "Scrollable landmark", icon: "search", button: "button" },
    { label: "TitleBar", subLabel: "Header & breadcrumbs", icon: "external", button: "button" },
  ];

  readonly panelNavGroupedItems: JsNavItemData[] = [
    { category: "Primitives", label: "JsIcon", icon: "search", button: "button" },
    { category: "Primitives", label: "JsMarkdown", icon: "check", button: "button" },
    { category: "Navigation", label: "JsNavItem", icon: "bell", notifyCount: 2, button: "button" },
    { category: "Navigation", label: "JsBtnSplit", icon: "list-ul", button: "button" },
    { category: "Layout", label: "JsPanel", icon: "table-cells", button: "button" },
    { category: "Layout", label: "JsTitleBar", icon: "external", button: "button" },
  ];

  readonly circleItems: JsNavItemData[] = [
    { label: "Search", icon: "search", button: "button" },
    { label: "Alerts", icon: "bell", button: "button" },
    { label: "Verified", icon: "check", button: "button" },
  ];

  onSelect(e: JsNavSelectEvent): void {
    this.lastSelect.set(e.item?.label || "(item)");
  }
}
