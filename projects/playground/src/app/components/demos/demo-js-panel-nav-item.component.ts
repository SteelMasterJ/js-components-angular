import { Component, signal } from "@angular/core";
import {
  JsIcon,
  JsPanel,
  JsPanelNavItem,
  type JsNavItemClickEvent,
  type JsNavItemData,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-panel-nav-item",
  standalone: true,
  imports: [JsIcon, JsPanel, JsPanelNavItem],
  template: `
    <div class="pg-stack">
      @if (lastClick()) {
        <p class="pg-hint" role="status" aria-live="polite">
          Last clicked: <strong>{{ lastClick() }}</strong>
        </p>
      }

      <div class="pg-card">
        <h3><code>dropPos</code> Variants &amp; Slot Forwarding (<code>[js-icon]</code>, <code>[js-tags]</code>)</h3>
        <div class="pg-row">
          <js-panel-nav-item
            theme="blue"
            dropPos="br"
            [item]="brItem"
            (itemClick)="onClick($event)"
          />
          <js-panel-nav-item
            theme="light"
            dropPos="bl"
            [item]="blItem"
            (itemClick)="onClick($event)"
          />
          <js-panel-nav-item
            theme="light"
            [item]="{ label: 'Forwarded Custom SVG Slot', subLabel: 'Delegates to JsNavItem', button: 'button' }"
            (itemClick)="onClick($event)"
          >
            <js-icon js-icon color="#1e7e34">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </js-icon>
          </js-panel-nav-item>
        </div>
      </div>

      <js-panel
        as="div"
        [headingLevel]="3"
        title="Inside JsPanel Header Slot"
        height="auto"
        [scroll]="false"
      >
        <js-panel-nav-item
          js-header-right
          size="xs"
          theme="lightblue"
          dropPos="br"
          dropTheme="light"
          [item]="panelMenuItem"
          (itemClick)="onClick($event)"
        />
        <p class="pg-panel-line">
          <code>JsPanelNavItem</code> wraps <code>JsNavItem</code> with panel-centric
          <code>dropPos</code> alignment (<code>bl</code>, <code>br</code>, <code>tl</code>,
          <code>tr</code>, <code>l</code>, <code>r</code>) and forwards all slots and events.
        </p>
      </js-panel>
    </div>
  `,
})
export class DemoJsPanelNavItem {
  readonly lastClick = signal("");

  readonly dropSimpleItems: JsNavItemData[] = [
    { header: true, label: "Actions" },
    { label: "View Details", icon: "search", onClick: () => this.lastClick.set("View Details") },
    { label: "Mark Complete", icon: "check", onClick: () => this.lastClick.set("Mark Complete") },
    { divider: true },
    { label: "Angular Docs", linkExt: "https://angular.dev" },
  ];

  readonly brItem: JsNavItemData = {
    label: "Panel Item (dropPos=br)",
    icon: "bell",
    notifyCount: 2,
    items: this.dropSimpleItems,
  };

  readonly blItem: JsNavItemData = {
    label: "Panel Item (dropPos=bl)",
    icon: "list-ul",
    items: this.dropSimpleItems,
  };

  readonly panelMenuItem: JsNavItemData = {
    label: "Panel Menu",
    icon: "ellipsis-vertical",
    items: this.dropSimpleItems,
  };

  onClick(e: JsNavItemClickEvent): void {
    this.lastClick.set(e.item?.label || "(clicked)");
  }
}
