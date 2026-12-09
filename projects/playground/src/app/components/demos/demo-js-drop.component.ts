import { Component, signal } from "@angular/core";
import {
  JsDrop,
  JsMarkdown,
  JsNavItem,
  JsSlotDirective,
  type JsNavItemData,
  type JsNavSelectEvent,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-drop",
  standalone: true,
  imports: [JsDrop, JsNavItem, JsSlotDirective],
  template: `
    <div class="pg-stack">
      @if (lastSelect()) {
        <p class="pg-hint" role="status" aria-live="polite">
          Last selected: <strong>{{ lastSelect() }}</strong>
        </p>
      }

      <div class="pg-card">
        <h3>Triggered Dropdowns (Auto-Flips Above Near Bottom Edge, Escape &amp; Outside-Click Close)</h3>
        <div class="pg-row">
          <js-drop
            triggerLabel="Dark Menu (sm)"
            triggerIcon="list-ul"
            theme="dark"
            size="sm"
            [items]="dropSimpleItems"
            (itemSelect)="onSelect($event)"
          />
          <js-drop
            triggerLabel="Light Tabbed (md, right)"
            triggerIcon="table-cells"
            theme="light"
            size="md"
            [tabs]="true"
            [right]="true"
            [parseMarkdown]="true"
            [items]="tabbedItems"
            (itemSelect)="onSelect($event)"
          />
          <js-drop
            triggerLabel="Dynamic [component] (md)"
            theme="light"
            size="md"
            [component]="dynamicModalContent"
            [componentProps]="dynamicProps"
          />
          <js-drop
            [(open)]="controlledDropOpen"
            triggerLabel="[(open)] Controlled"
            theme="dark"
            size="sm"
          >
            <ng-template jsSlot="default" let-close="close">
              <div class="pg-drop-custom">
                <p>Custom slot content inside <code>JsDrop</code>.</p>
                <js-nav-item
                  size="xs"
                  theme="blue"
                  [item]="{ label: 'Close Programmatically', button: 'button' }"
                  (itemClick)="close()"
                />
              </div>
            </ng-template>
          </js-drop>
          <js-drop theme="light" size="md" [items]="dropSimpleItems" (itemSelect)="onSelect($event)">
            <ng-template jsSlot="trigger" let-open="open" let-toggle="toggle" let-panelId="panelId">
              <js-nav-item
                theme="lightblue"
                size="sm"
                [item]="{
                  label: open ? 'Close Custom Trigger' : 'Custom trigger Slot',
                  icon: 'bell',
                  button: 'button',
                  ariaExpanded: open,
                  ariaControls: panelId
                }"
                (itemClick)="toggle()"
              />
            </ng-template>
          </js-drop>
        </div>
      </div>

      <div class="pg-card">
        <h3>Standalone Inline Panels (No Trigger — Backwards-Compatible Panel Mode)</h3>
        <div class="pg-row pg-row--top">
          <js-drop
            theme="dark"
            size="sm"
            ariaLabel="Inline dark panel"
            [items]="dropSimpleItems"
            (itemSelect)="onSelect($event)"
          />
          <js-drop
            theme="light"
            size="md"
            [tabs]="true"
            [parseMarkdown]="true"
            ariaLabel="Inline light tabbed panel"
            [items]="tabbedItems"
            (itemSelect)="onSelect($event)"
          />
        </div>
      </div>
    </div>
  `,
})
export class DemoJsDrop {
  readonly controlledDropOpen = signal<boolean | undefined>(false);
  readonly lastSelect = signal("");
  readonly dynamicModalContent = JsMarkdown;
  readonly dynamicProps = {
    val: "Rendered inside **JsDrop** via `[component]` gn[Live]",
    parse: true,
  };

  readonly dropSimpleItems: JsNavItemData[] = [
    { header: true, label: "Actions" },
    { label: "View Details", icon: "search", button: "button" },
    { label: "Mark Complete", icon: "check", button: "button" },
    { divider: true },
    { label: "Angular Docs", linkExt: "https://angular.dev" },
  ];

  readonly tabbedItems: JsNavItemData[] = [
    {
      id: "recent",
      label: "Recent",
      items: [
        { label: "*Project Alpha* gn[Active]", subLabel: "Updated 2m ago", button: "button" },
        { label: "Design Tokens", subLabel: "Updated 1h ago", button: "button" },
      ],
    },
    {
      id: "starred",
      label: "Starred",
      items: [
        { label: "Component Guide bl[Docs]", linkExt: "https://angular.dev" },
        { label: "Accessibility Checklist", icon: "check", button: "button" },
      ],
    },
  ];

  onSelect(e: JsNavSelectEvent): void {
    this.lastSelect.set(e.item?.label || "(selected)");
  }
}
