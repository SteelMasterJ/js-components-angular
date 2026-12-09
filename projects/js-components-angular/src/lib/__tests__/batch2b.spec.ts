import { Component, input, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { JsSlotDirective } from "../directives/js-slot.directive";
import { JsPanelNavItem } from "../components/panel-nav-item/panel-nav-item.component";
import { JsBtnSplit } from "../components/btn-split/btn-split.component";
import { JsNavList } from "../components/nav-list/nav-list.component";
import { JsDrop } from "../components/drop/drop.component";
import type { JsNavItemData, JsNavSelectEvent } from "../types";

@Component({
  standalone: true,
  template: `<div class="dynamic-widget">{{ heading() }}</div>`,
})
class DynamicWidget {
  readonly heading = input("Hello Widget");
}

@Component({
  standalone: true,
  imports: [JsDrop, JsSlotDirective],
  template: `
    <js-drop
      [(open)]="open"
      [items]="items"
      [tabs]="false"
      (itemSelect)="selected = $event"
    >
      <ng-template jsSlot="trigger" let-toggle="toggle" let-isOpen="open">
        <button type="button" class="custom-trigger" (click)="toggle()">
          Trigger ({{ isOpen }})
        </button>
      </ng-template>
    </js-drop>
  `,
})
class CustomDropHost {
  open = signal(false);
  items: JsNavItemData[] = [
    { label: "Profile", button: "button" },
    { label: "Sign Out", button: "button" },
  ];
  selected: JsNavSelectEvent | null = null;
}

describe("Batch 2B: JsPanelNavItem", () => {
  it("delegates to JsNavItem, renders icons & drop arrow, maps dropPos='br' to dropRight, and opens menu items", () => {
    const fixture = TestBed.createComponent(JsPanelNavItem);
    fixture.componentRef.setInput("dropPos", "br");
    fixture.componentRef.setInput("item", {
      label: "More",
      icon: "bell",
      items: [{ label: "Edit" }],
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector("js-nav-item-icon js-icon svg path")).toBeTruthy();
    expect(fixture.nativeElement.querySelector("js-nav-item-actions js-icon svg path")).toBeTruthy();

    fixture.nativeElement.querySelector("button.js-nav-item__trigger").click();
    fixture.detectChanges();

    const drop = fixture.nativeElement.querySelector(".js-nav-item__drop");
    expect(drop).toBeTruthy();
    expect(drop.classList.contains("js-nav-item__drop--right")).toBe(true);
    expect(drop.querySelector('ul[role="menu"]')?.textContent).toContain("Edit");
  });
});

describe("Batch 2B: JsBtnSplit", () => {
  it("renders role=group with auto aria-label, connected items, and dropdown arrow SVG", () => {
    const fixture = TestBed.createComponent(JsBtnSplit);
    fixture.componentRef.setInput("grow", "first");
    fixture.componentRef.setInput("items", [
      { label: "Save", icon: "check", button: "button" },
      { tip: "More", items: [{ label: "Save As" }] },
    ]);
    fixture.detectChanges();

    const group = fixture.nativeElement.querySelector('[role="group"]');
    expect(group.getAttribute("aria-label")).toBe("2 actions");
    expect(group.classList.contains("js-btn-split--grow-first")).toBe(true);
    const splitItems = fixture.nativeElement.querySelectorAll(".js-btn-split__item");
    expect(splitItems.length).toBe(2);
    expect(splitItems[0].querySelector("js-nav-item-icon js-icon svg path")).toBeTruthy();
    expect(splitItems[1].querySelector("js-nav-item-actions js-icon svg path")).toBeTruthy();
  });
});

describe("Batch 2B: JsNavList", () => {
  it("renders headers, dividers, menu items, and omits role=menu when mixed widgets exist", () => {
    const fixture = TestBed.createComponent(JsNavList);
    fixture.componentRef.setInput("menu", true);
    fixture.componentRef.setInput("items", [
      { header: true, label: "Section" },
      { label: "Item 1", button: "button" },
      { divider: true },
      { label: "Item 2", button: "button" },
    ]);
    fixture.detectChanges();

    const list = fixture.nativeElement.querySelector("ul.js-nav-list__items");
    expect(list.getAttribute("role")).toBe("menu");
    expect(fixture.nativeElement.querySelector(".js-nav-list__header")?.textContent).toContain("Section");
    expect(fixture.nativeElement.querySelector("hr.js-nav-list__divider")).toBeTruthy();

    fixture.componentRef.setInput("items", [
      { label: "Item 1", button: "button" },
      { component: DynamicWidget, props: { heading: "Embedded" } },
    ]);
    fixture.detectChanges();

    expect(list.getAttribute("role")).toBeNull();
    expect(fixture.nativeElement.querySelector(".dynamic-widget")?.textContent).toBe("Embedded");
  });
});

describe("Batch 2B: JsDrop", () => {
  it("renders inline panel without trigger and dynamic component", () => {
    const fixture = TestBed.createComponent(JsDrop);
    fixture.componentRef.setInput("component", DynamicWidget);
    fixture.componentRef.setInput("componentProps", { heading: "Pop Content" });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector(".js-drop__panel")).toBeTruthy();
    expect(fixture.nativeElement.querySelector(".dynamic-widget")?.textContent).toBe("Pop Content");
  });

  it("toggles triggered popover with custom trigger slot, emits itemSelect, and closes on select", () => {
    const fixture = TestBed.createComponent(CustomDropHost);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector(".js-drop__panel")).toBeNull();

    fixture.nativeElement.querySelector(".custom-trigger").click();
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(true);
    expect(fixture.nativeElement.querySelector(".js-drop__panel")).toBeTruthy();

    const firstBtn = fixture.nativeElement.querySelector(".js-drop__panel button.js-nav-item__trigger");
    firstBtn.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected?.item.label).toBe("Profile");
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it("renders tabbed dropdown menu and closes on Escape", () => {
    const fixture = TestBed.createComponent(JsDrop);
    fixture.componentRef.setInput("triggerLabel", "Open");
    fixture.componentRef.setInput("tabs", true);
    fixture.componentRef.setInput("items", [
      { label: "First", items: [{ label: "Alpha", button: "button" }] },
      { label: "Second", items: [{ label: "Beta", button: "button" }] },
    ]);
    fixture.detectChanges();

    fixture.nativeElement.querySelector(".js-drop__trigger").click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="tablist"]')).toBeTruthy();

    fixture.nativeElement
      .querySelector(".js-drop")
      .dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector(".js-drop__panel")).toBeNull();
  });
});
