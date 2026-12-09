import { Component, signal } from "@angular/core";
import {
  JsMarkdown,
  JsNavList,
  type JsNavItemData,
  type JsNavSelectEvent,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-nav-list",
  standalone: true,
  imports: [JsNavList],
  template: `
    <div class="pg-stack">
      @if (lastSelect()) {
        <p class="pg-hint" role="status" aria-live="polite">
          Last selected: <strong>{{ lastSelect() }}</strong>
        </p>
      }

      <div class="pg-grid-2">
        <div class="pg-card pg-dark-card">
          <h3>Dark Theme (menu=true, Headers, Dividers, Embedded JsBtnSplit &amp; Nested Submenu)</h3>
          <js-nav-list
            theme="dark"
            size="sm"
            [menu]="true"
            [parseMarkdown]="true"
            ariaLabel="Dark navigation list"
            [items]="navListDemoItems"
            (itemSelect)="onSelect($event)"
          />
        </div>

        <div class="pg-card">
          <h3>Light Theme (Custom component Entry, Badges &amp; External Link)</h3>
          <js-nav-list
            theme="light"
            size="sm"
            [parseMarkdown]="true"
            ariaLabel="Light navigation list"
            [items]="navListLightItems"
            (itemSelect)="onSelect($event)"
          />
        </div>
      </div>
    </div>
  `,
})
export class DemoJsNavList {
  readonly lastSelect = signal("");

  readonly navListDemoItems: JsNavItemData[] = [
    { header: true, label: "Workspace" },
    { label: "Dashboard", icon: "table-cells", active: true, button: "button" },
    { label: "Notifications", icon: "bell", notifyCount: 6, notifyColor: "red", button: "button" },
    { divider: true },
    {
      split: true,
      items: [
        { label: "Import", button: "button" },
        { label: "Export", button: "button" },
      ],
    },
    { divider: true },
    {
      label: "Nested Tools",
      items: [
        { label: "Token Inspector", onClick: () => this.lastSelect.set("Token Inspector") },
        { label: "WCAG Audit", icon: "check", onClick: () => this.lastSelect.set("WCAG Audit") },
      ],
    },
  ];

  readonly navListLightItems: JsNavItemData[] = [
    { header: true, label: "Resources *v21*" },
    {
      component: JsMarkdown,
      props: {
        val: "Custom **component** row rendered inside JsNavList bl[Live]",
        parse: true,
      },
    },
    { divider: true },
    { label: "Design System", subLabel: "Tokens & vanilla CSS", icon: "check", button: "button" },
    { label: "External Guide", linkExt: "https://angular.dev" },
  ];

  onSelect(e: JsNavSelectEvent): void {
    this.lastSelect.set(e.item?.label || "(selected)");
  }
}
