import { Component, computed, signal } from "@angular/core";
import {
  JsBtnSplit,
  type JsNavItemClickEvent,
  type JsNavItemData,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-btn-split",
  standalone: true,
  imports: [JsBtnSplit],
  template: `
    <div class="pg-stack">
      @if (lastClick()) {
        <p class="pg-hint" role="status" aria-live="polite">
          Last clicked: <strong>{{ lastClick() }}</strong>
        </p>
      }

      <div class="pg-card">
        <h3>Connected Split Button with Action Dropdown &amp; Sizes (sm, md, lg)</h3>
        <div class="pg-row">
          <js-btn-split
            size="sm"
            theme="blue"
            ariaLabel="Publish actions small"
            [items]="splitPublishItems"
            (itemClick)="onClick($event)"
          />
          <js-btn-split
            size="md"
            theme="lightblue"
            ariaLabel="Publish actions medium"
            [items]="splitPublishItems"
            (itemClick)="onClick($event)"
          />
          <js-btn-split
            size="lg"
            theme="green"
            ariaLabel="Publish actions large"
            [items]="splitPublishItems"
            (itemClick)="onClick($event)"
          />
        </div>
      </div>

      <div class="pg-card">
        <h3>Grow Modes (grow="first", grow="first-hover", grow="last", grow="all")</h3>
        <div class="pg-stack">
          <js-btn-split
            grow="first"
            theme="light"
            ariaLabel="Grow first group"
            [items]="growFirstItems"
            (itemClick)="onClick($event)"
          />
          <js-btn-split
            grow="first-hover"
            theme="light"
            ariaLabel="Grow first-hover group"
            [items]="growFirstHoverItems"
            (itemClick)="onClick($event)"
          />
          <js-btn-split
            grow="last"
            theme="light"
            ariaLabel="Grow last group"
            [items]="growLastItems"
            (itemClick)="onClick($event)"
          />
          <js-btn-split
            grow="all"
            theme="dark"
            ariaLabel="Equal width segmented buttons"
            [items]="periodItems()"
            (itemClick)="onPeriodClick($event)"
          />
        </div>
      </div>

      <div class="pg-card">
        <h3>Spaced Pill Mode (spaced=true) &amp; Circle Mode (circle=true)</h3>
        <div class="pg-stack">
          <js-btn-split
            [spaced]="true"
            grow="all"
            theme="lightblue"
            ariaLabel="Spaced navigation actions"
            [items]="spacedNavItems"
            (itemClick)="onClick($event)"
          />
          <js-btn-split
            [circle]="true"
            [spaced]="true"
            theme="purple"
            ariaLabel="Circle icon actions"
            [items]="circleItems"
            (itemClick)="onClick($event)"
          />
        </div>
      </div>
    </div>
  `,
})
export class DemoJsBtnSplit {
  readonly lastClick = signal("");
  readonly activePeriod = signal<"Day" | "Week" | "Month">("Day");

  readonly splitPublishItems: JsNavItemData[] = [
    { label: "Publish", icon: "check", button: "button" },
    {
      tip: "Publish options",
      items: [
        { label: "Publish Now", icon: "check", onClick: () => this.lastClick.set("Publish Now") },
        { label: "Schedule...", icon: "bell", onClick: () => this.lastClick.set("Schedule...") },
        { divider: true },
        { label: "Save as Draft", onClick: () => this.lastClick.set("Save as Draft") },
      ],
    },
  ];

  readonly growFirstItems: JsNavItemData[] = [
    { label: "Primary (grow=first)", icon: "check", button: "button" },
    { label: "Edit", button: "button" },
    {
      icon: "ellipsis-vertical",
      tip: "More",
      items: [
        { label: "Archive", onClick: () => this.lastClick.set("Archive") },
        { label: "Delete", onClick: () => this.lastClick.set("Delete") },
      ],
    },
  ];

  readonly growFirstHoverItems: JsNavItemData[] = [
    { label: "Hover me to highlight siblings (grow=first-hover)", button: "button" },
    { label: "Info", button: "button" },
    { label: "Open", arrow: true, button: "button" },
  ];

  readonly growLastItems: JsNavItemData[] = [
    { icon: "bell", tip: "Alerts", button: "button" },
    { label: "Stretched Trailing Button (grow=last)", button: "button" },
  ];

  readonly periodItems = computed<JsNavItemData[]>(() => {
    const active = this.activePeriod();
    return (["Day", "Week", "Month"] as const).map((period) => ({
      id: period,
      label: period,
      active: active === period,
      button: "button",
    }));
  });

  readonly spacedNavItems: JsNavItemData[] = [
    { label: "Back", icon: "chevron-left", button: "button" },
    { label: "Save Draft", button: "button" },
    { label: "Next", icon: "chevron-right", button: "button" },
  ];

  readonly circleItems: JsNavItemData[] = [
    { label: "Alerts", icon: "bell", button: "button" },
    { label: "Find", icon: "search", button: "button" },
  ];

  onClick(e: JsNavItemClickEvent): void {
    this.lastClick.set(e.item?.label || e.item?.tip || "(clicked)");
  }

  onPeriodClick(e: JsNavItemClickEvent): void {
    const label = e.item?.label as "Day" | "Week" | "Month" | undefined;
    if (label === "Day" || label === "Week" || label === "Month") {
      this.activePeriod.set(label);
    }
    this.onClick(e);
  }
}
