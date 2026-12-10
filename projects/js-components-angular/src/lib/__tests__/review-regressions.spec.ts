import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { describe, expect, it } from "vitest";
import { JsAccordion } from "../components/accordion/accordion.component";
import { JsForm } from "../components/form/form.component";
import { JsInputCheckbox } from "../components/input-checkbox/input-checkbox.component";
import { JsInput } from "../components/input/input.component";
import { JsMarkdown } from "../components/markdown/markdown.component";
import { JsModal } from "../components/modal/modal.component";
import { JsNavItem } from "../components/nav-item/nav-item.component";
import { JsPanel } from "../components/panel/panel.component";
import { JsPortalDirective } from "../directives/js-portal.directive";
import { JsToastService } from "../services/js-toast.service";
import { isSafeImageUrl, isSafeUrl } from "../utils/sanitize";

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, JsInputCheckbox],
  template: `
    <form [formGroup]="form">
      <js-input-checkbox
        formControlName="roles"
        label="Roles"
        [items]="[
          { label: 'Admin', value: 'admin' },
          { label: 'Editor', value: 'editor' }
        ]"
      />
    </form>
  `,
})
class CheckboxGroupCvaHost {
  readonly form = new FormGroup({
    roles: new FormControl<string[]>(["editor"], { nonNullable: true }),
  });
}

@Component({
  standalone: true,
  imports: [JsPortalDirective],
  template: `<div [jsPortal]="selector" class="portal-node">Hello</div>`,
})
class InvalidPortalHost {
  selector = "###invalid[selector";
}

describe("PR Review Regression Guards", () => {
  it("rejects protocol-relative URLs in isSafeUrl and allows safe data:image/* in isSafeImageUrl", () => {
    expect(isSafeUrl("//evil.example/path")).toBe(false);
    expect(isSafeUrl("/relative/path")).toBe(true);
    expect(isSafeUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeImageUrl("data:image/png;base64,iVBORw0KGgo=")).toBe(true);
    expect(isSafeImageUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
  });

  it("preserves initial checkbox group selections via ControlValueAccessor", () => {
    const fixture = TestBed.createComponent(CheckboxGroupCvaHost);
    fixture.detectChanges();
    const inputs = Array.from(
      fixture.nativeElement.querySelectorAll('input[type="checkbox"]')
    ) as HTMLInputElement[];
    expect(inputs.length).toBe(2);
    expect(inputs[0].checked).toBe(false);
    expect(inputs[1].checked).toBe(true);
  });

  it("renders an unbound single JsInputCheckbox as unchecked by default", () => {
    const fixture = TestBed.createComponent(JsInputCheckbox);
    fixture.componentRef.setInput("label", "Accept terms");
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector(
      'input[type="checkbox"]'
    ) as HTMLInputElement;
    expect(input.checked).toBe(false);
  });

  it("gives titleless JsModal an accessible aria-label instead of dangling aria-labelledby", () => {
    const fixture = TestBed.createComponent(JsModal);
    fixture.componentRef.setInput("open", true);
    fixture.componentRef.setInput("ariaLabel", "Confirm delete");
    fixture.componentRef.setInput("disableTeleport", true);
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('[role="dialog"]');
    expect(dialog?.getAttribute("aria-labelledby")).toBeNull();
    expect(dialog?.getAttribute("aria-label")).toBe("Confirm delete");
  });

  it("matches numeric item.id before array index in JsAccordion", () => {
    const fixture = TestBed.createComponent(JsAccordion);
    fixture.componentRef.setInput("items", [
      { id: 2, label: "First (id=2)", content: "Body 2" },
      { id: 0, label: "Second (id=0)", content: "Body 0" },
    ]);
    fixture.componentRef.setInput("value", 0);
    fixture.detectChanges();

    const triggers = fixture.nativeElement.querySelectorAll(".js-accordion__trigger");
    expect(triggers[0].getAttribute("aria-expanded")).toBe("false");
    expect(triggers[1].getAttribute("aria-expanded")).toBe("true");
  });

  it("blocks unsafe backgroundImage URLs in JsPanel and unsafe linkExt in JsNavItem", () => {
    const panelFix = TestBed.createComponent(JsPanel);
    panelFix.componentRef.setInput("backgroundImage", 'javascript:alert(1)');
    panelFix.detectChanges();
    const bgImg = panelFix.nativeElement.querySelector(".js-panel__bg-img") as HTMLElement;
    expect(bgImg.style.backgroundImage).toBe("");

    const navFix = TestBed.createComponent(JsNavItem);
    navFix.componentRef.setInput("item", { label: "Bad", linkExt: "javascript:alert(1)" });
    navFix.detectChanges();
    const trigger = navFix.nativeElement.querySelector(".js-nav-item__trigger");
    expect(trigger?.tagName).toBe("BUTTON");
  });

  it("hides aria-expanded and aria-controls when autocomplete has 0 matching options", () => {
    const fixture = TestBed.createComponent(JsInput);
    fixture.componentRef.setInput("label", "Fruit");
    fixture.componentRef.setInput("items", [{ label: "Apple" }, { label: "Banana" }]);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector("input") as HTMLInputElement;
    input.dispatchEvent(new FocusEvent("focus"));
    input.value = "zzz";
    input.dispatchEvent(new Event("input"));
    fixture.detectChanges();

    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(input.getAttribute("aria-controls")).toBeNull();
  });

  it("validates numeric min/max rules in JsForm and does not crash on invalid regex", () => {
    const fixture = TestBed.createComponent(JsForm);
    fixture.componentRef.setInput("schema", {
      items: [
        {
          name: "age",
          label: "Age",
          type: "number",
          value: 12,
          validation: [{ min: 18, max: 65 }],
        },
        {
          name: "code",
          label: "Code",
          type: "text",
          value: "abc",
          validation: [{ pattern: "[unclosed" }],
        },
      ],
    });
    fixture.detectChanges();

    const valid = fixture.componentInstance.validateStep(0);
    expect(valid).toBe(false);
    expect(fixture.componentInstance.schema().items[0].invalid).toBe(true);
    expect(fixture.componentInstance.schema().items[1].invalid).toBe(false);
  });

  it("preserves showTitle in plain-text JsMarkdown and does not corrupt * in link hrefs", () => {
    const fixture = TestBed.createComponent(JsMarkdown);
    fixture.componentRef.setInput("val", "Plain label");
    fixture.componentRef.setInput("showTitle", true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector(".js-md")?.getAttribute("title")).toBe(
      "Plain label"
    );

    fixture.componentRef.setInput("parse", true);
    fixture.componentRef.setInput("val", "[Docs](https://example.com/*v1*) and [Home](/home)");
    fixture.detectChanges();
    const links = fixture.nativeElement.querySelectorAll("a");
    expect(links[0].getAttribute("href")).toBe("https://example.com/*v1*");
    expect(links[0].getAttribute("target")).toBe("_blank");
    expect(links[1].getAttribute("href")).toBe("/home");
    expect(links[1].getAttribute("target")).toBeNull();
  });

  it("deduplicates matching custom IDs in JsToastService", () => {
    const service = TestBed.inject(JsToastService);
    service.clear();
    service.info("First", { id: "sync-status" });
    service.success("Updated", { id: "sync-status" });
    expect(service.items().length).toBe(1);
    expect(service.items()[0].message).toBe("Updated");
    expect(service.items()[0].type).toBe("success");
    service.clear();
  });

  it("handles invalid CSS selectors safely in JsPortalDirective", () => {
    const fixture = TestBed.createComponent(InvalidPortalHost);
    expect(() => fixture.detectChanges()).not.toThrow();
    fixture.destroy();
  });
});
