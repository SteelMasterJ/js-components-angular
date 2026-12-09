import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { JsSlotDirective } from "../directives/js-slot.directive";
import { JsAccordion, type JsAccordionValue } from "../components/accordion/accordion.component";
import type { JsAccordionItem } from "../types";

const SAMPLE_ITEMS: JsAccordionItem[] = [
  { id: "one", label: "First Section", subLabel: "Summary", content: "Body one", open: true },
  { id: "two", label: "Disabled Section", disabled: true, content: "Body two" },
  { id: "three", label: "Third Section", badge: "New", content: "Body three" },
];

@Component({
  standalone: true,
  imports: [JsAccordion, JsSlotDirective],
  template: `
    <js-accordion
      [items]="items"
      [(value)]="value"
      [multiple]="multiple()"
      [collapsible]="collapsible()"
      [headingLevel]="2"
      variant="separated"
      theme="dark"
      chevronPosition="left"
    >
      <ng-template jsSlot="item-one" let-item let-open="open">
        <p class="custom-one">Custom {{ item.label }} ({{ open }})</p>
      </ng-template>
    </js-accordion>
  `,
})
class ControlledAccordionHost {
  items = SAMPLE_ITEMS;
  value = signal<JsAccordionValue>("one");
  multiple = signal(false);
  collapsible = signal(true);
}

describe("Batch 2C: JsAccordion", () => {
  it("renders semantic headings, native buttons, and linked ARIA regions", () => {
    const fixture = TestBed.createComponent(JsAccordion);
    fixture.componentRef.setInput("items", SAMPLE_ITEMS);
    fixture.componentRef.setInput("headingLevel", 4);
    fixture.detectChanges();

    const headings = fixture.nativeElement.querySelectorAll("h4.js-accordion__heading");
    expect(headings.length).toBe(3);

    const firstBtn = headings[0].querySelector("button");
    const firstPanelId = firstBtn.getAttribute("aria-controls");
    const firstPanel = fixture.nativeElement.querySelector(`#${firstPanelId}`);
    expect(firstPanel?.getAttribute("role")).toBe("region");
    expect(firstPanel?.getAttribute("aria-labelledby")).toBe(firstBtn.id);
    expect(firstBtn.getAttribute("aria-expanded")).toBe("true");
    expect(firstPanel?.hidden).toBe(false);
  });

  it("supports uncontrolled toggle and collapsible=false", () => {
    const fixture = TestBed.createComponent(JsAccordion);
    fixture.componentRef.setInput("items", SAMPLE_ITEMS);
    fixture.componentRef.setInput("collapsible", false);
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll("button.js-accordion__trigger");
    // Clicking already open item when collapsible=false keeps it open
    buttons[0].click();
    fixture.detectChanges();
    expect(buttons[0].getAttribute("aria-expanded")).toBe("true");

    // Clicking third item opens it and closes first
    buttons[2].click();
    fixture.detectChanges();
    expect(buttons[0].getAttribute("aria-expanded")).toBe("false");
    expect(buttons[2].getAttribute("aria-expanded")).toBe("true");
  });

  it("supports controlled [(value)] in single and multiple modes and ignores disabled items", () => {
    const fixture = TestBed.createComponent(ControlledAccordionHost);
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll("button.js-accordion__trigger");
    expect(fixture.nativeElement.querySelector(".custom-one")?.textContent).toContain("Custom First Section (true)");

    // Disabled click ignored
    buttons[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe("one");

    // Switch to multiple
    fixture.componentInstance.multiple.set(true);
    fixture.componentInstance.value.set(["one"]);
    fixture.detectChanges();

    buttons[2].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toEqual(["one", "three"]);
  });

  it("handles WAI-ARIA keyboard navigation (ArrowDown, ArrowUp, Home, End) skipping disabled items", () => {
    const fixture = TestBed.createComponent(JsAccordion);
    fixture.componentRef.setInput("items", SAMPLE_ITEMS);
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll(
      "button.js-accordion__trigger"
    ) as NodeListOf<HTMLButtonElement>;
    buttons[0].focus();

    buttons[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(buttons[2]);

    buttons[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    expect(document.activeElement).toBe(buttons[0]);

    buttons[0].dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(document.activeElement).toBe(buttons[2]);
  });
});
