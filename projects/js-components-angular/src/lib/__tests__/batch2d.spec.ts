import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from "@angular/forms";
import { JsInput } from "../components/input/input.component";
import { JsInputCheckbox } from "../components/input-checkbox/input-checkbox.component";
import { JsInputRadio } from "../components/input-radio/input-radio.component";
import { JsForm } from "../components/form/form.component";
import type { JsFormSchema, JsFormSubmitEntry } from "../types";

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, JsInput, JsInputCheckbox, JsInputRadio],
  template: `
    <form [formGroup]="form">
      <js-input formControlName="name" label="Full Name" />
      <js-input-checkbox
        formControlName="roles"
        label="Roles"
        [items]="[
          { label: 'Admin', value: 'admin' },
          { label: 'Editor', value: 'editor' }
        ]"
      />
      <js-input-radio
        formControlName="plan"
        label="Plan"
        [items]="[
          { label: 'Starter', value: 'starter' },
          { label: 'Pro', value: 'pro' }
        ]"
      />
    </form>
  `,
})
class ReactiveFormsHost {
  form = new FormGroup({
    name: new FormControl("Ada"),
    roles: new FormControl<string[]>(["admin"]),
    plan: new FormControl("starter"),
  });
}

@Component({
  standalone: true,
  imports: [FormsModule, JsInput, JsInputCheckbox],
  template: `
    <js-input [(ngModel)]="email" label="Email" type="email" />
    <js-input-checkbox [(ngModel)]="accepted" label="Accept terms" />
  `,
})
class TemplateFormsHost {
  email = "hello@example.com";
  accepted = false;
}

@Component({
  standalone: true,
  imports: [JsForm],
  template: `
    <js-form
      [(schema)]="schema"
      (formSubmit)="submitted = $event"
      (stepChange)="stepChanges.push($event)"
    />
  `,
})
class MultiStepFormHost {
  schema = signal<JsFormSchema>({
    steps: [
      { label: "Account", subLabel: "Basic details", end: 3 },
      { label: "Preferences" },
    ],
    items: [
      { name: "email", type: "email", label: "Email", value: "" },
      {
        name: "accountType",
        type: "select",
        label: "Type",
        value: "personal",
        items: [
          { label: "Personal", value: "personal" },
          { label: "Business", value: "business" },
        ],
        actions: [{ name: "company", action: "show", value: "business" }],
      },
      { name: "company", type: "text", label: "Company", value: "", hide: true },
      {
        name: "plan",
        type: "radio",
        label: "Plan",
        value: "free",
        items: [
          { label: "Free", value: "free" },
          { label: "Team", value: "team" },
        ],
      },
    ],
  });
  submitted: JsFormSubmitEntry[] | null = null;
  stepChanges: number[] = [];
}

@Component({
  standalone: true,
  imports: [JsInput],
  template: `
    <js-input label="Search">
      <svg js-icon class="custom-input-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /></svg>
    </js-input>
  `,
})
class CustomInputIconHost {}

describe("Batch 2D: JsInput", () => {
  it("renders projected [js-icon] even when icon input is empty", () => {
    const fixture = TestBed.createComponent(CustomInputIconHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector(".custom-input-icon")).toBeTruthy();
  });

  it("supports text, textarea, floating label, native attributes, and role=alert error", () => {
    const fixture = TestBed.createComponent(JsInput);
    fixture.componentRef.setInput("label", "Username");
    fixture.componentRef.setInput("name", "username");
    fixture.componentRef.setInput("labelPlaceholder", true);
    fixture.componentRef.setInput("error", "Required field");
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector("input.js-input__native") as HTMLInputElement;
    expect(input.getAttribute("name")).toBe("username");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain("Required field");

    input.value = "ada";
    input.dispatchEvent(new Event("input"));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe("ada");
    expect(fixture.nativeElement.querySelector(".js-input--has-value")).toBeTruthy();

    fixture.componentRef.setInput("type", "textarea");
    fixture.componentRef.setInput("rows", 5);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector("textarea")?.getAttribute("rows")).toBe("5");
  });

  it("supports WAI-ARIA Select-Only Combobox with keyboard navigation and hidden form input", () => {
    const fixture = TestBed.createComponent(JsInput);
    fixture.componentRef.setInput("type", "select");
    fixture.componentRef.setInput("name", "country");
    fixture.componentRef.setInput("label", "Country");
    fixture.componentRef.setInput("items", [
      { label: "Canada", value: "ca" },
      { label: "Disabled", value: "xx", disabled: true },
      { label: "United States", value: "us" },
    ]);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('button[role="combobox"]');
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(fixture.nativeElement.querySelector('[role="listbox"]')).toBeTruthy();

    // Move past disabled item to "United States" and select via Enter
    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    fixture.detectChanges();
    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.value()).toBe("us");
    expect(trigger.textContent).toContain("United States");
    const hidden = fixture.nativeElement.querySelector('input[type="hidden"][name="country"]') as HTMLInputElement;
    expect(hidden?.value).toBe("us");
  });

  it("supports autocomplete filtering and option selection", () => {
    const fixture = TestBed.createComponent(JsInput);
    fixture.componentRef.setInput("type", "text");
    fixture.componentRef.setInput("items", [
      { label: "Angular", value: "angular" },
      { label: "Vue", value: "vue" },
    ]);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector("input.js-input__native") as HTMLInputElement;
    input.dispatchEvent(new FocusEvent("focus"));
    input.value = "ang";
    input.dispatchEvent(new Event("input"));
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll('[role="option"]');
    expect(options.length).toBe(1);
    expect(options[0].textContent).toContain("Angular");

    options[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe("angular");
  });
});

describe("Batch 2D: JsInputCheckbox & JsInputRadio", () => {
  it("renders checkbox group fieldset/legend with selection count and single boolean mode", () => {
    const fixture = TestBed.createComponent(JsInputCheckbox);
    fixture.componentRef.setInput("label", "Features");
    fixture.componentRef.setInput("items", [
      { label: "SSR", value: "ssr" },
      { label: "A11y", value: "a11y" },
    ]);
    fixture.componentRef.setInput("value", ["ssr"]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector("fieldset legend")?.textContent?.trim()).toBe("Features");
    const boxes = fixture.nativeElement.querySelectorAll('input[type="checkbox"]') as NodeListOf<HTMLInputElement>;
    boxes[1].checked = true;
    boxes[1].dispatchEvent(new Event("change"));
    fixture.detectChanges();

    expect(fixture.componentInstance.value()).toEqual(["ssr", "a11y"]);
    expect(fixture.nativeElement.querySelector("legend")?.textContent?.trim()).toBe("Features (2)");

    // Single boolean mode
    fixture.componentRef.setInput("items", []);
    fixture.componentRef.setInput("value", false);
    fixture.detectChanges();
    const single = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
    single.checked = true;
    single.dispatchEvent(new Event("change"));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe(true);
  });

  it("renders radio group and accessible swatch dots with sr-only labels", () => {
    const fixture = TestBed.createComponent(JsInputRadio);
    fixture.componentRef.setInput("label", "Accent");
    fixture.componentRef.setInput("dots", true);
    fixture.componentRef.setInput("items", [
      { label: "Ocean Blue", value: "blue", color: "#1d6f90" },
      { label: "Forest Green", value: "green", color: "#1e7e34" },
    ]);
    fixture.detectChanges();

    const radios = fixture.nativeElement.querySelectorAll('input[type="radio"]') as NodeListOf<HTMLInputElement>;
    expect(fixture.nativeElement.querySelector(".js-sr-only")?.textContent?.trim()).toBe("Ocean Blue");
    radios[1].checked = true;
    radios[1].dispatchEvent(new Event("change"));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe("green");
  });
});

describe("Batch 2D: Angular ControlValueAccessor Integration", () => {
  it("binds JsInput, JsInputCheckbox, and JsInputRadio to Reactive Forms FormGroup", () => {
    const fixture = TestBed.createComponent(ReactiveFormsHost);
    fixture.detectChanges();

    const textInput = fixture.nativeElement.querySelector('js-input input.js-input__native') as HTMLInputElement;
    expect(textInput.value).toBe("Ada");

    textInput.value = "Grace";
    textInput.dispatchEvent(new Event("input"));
    fixture.detectChanges();
    expect(fixture.componentInstance.form.value.name).toBe("Grace");

    const checkboxes = fixture.nativeElement.querySelectorAll('js-input-checkbox input[type="checkbox"]') as NodeListOf<HTMLInputElement>;
    expect(checkboxes[0].checked).toBe(true);
    checkboxes[1].checked = true;
    checkboxes[1].dispatchEvent(new Event("change"));
    fixture.detectChanges();
    expect(fixture.componentInstance.form.value.roles).toEqual(["admin", "editor"]);

    const radios = fixture.nativeElement.querySelectorAll('js-input-radio input[type="radio"]') as NodeListOf<HTMLInputElement>;
    radios[1].checked = true;
    radios[1].dispatchEvent(new Event("change"));
    fixture.detectChanges();
    expect(fixture.componentInstance.form.value.plan).toBe("pro");

    // Disabled state propagates from FormControl
    fixture.componentInstance.form.controls.name.disable();
    fixture.detectChanges();
    expect(textInput.disabled).toBe(true);
  });

  it("binds JsInput and JsInputCheckbox to Template-driven [(ngModel)]", async () => {
    const fixture = TestBed.createComponent(TemplateFormsHost);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector("js-input input") as HTMLInputElement;
    expect(input.value).toBe("hello@example.com");

    input.value = "new@example.com";
    input.dispatchEvent(new Event("input"));
    const cb = fixture.nativeElement.querySelector('js-input-checkbox input[type="checkbox"]') as HTMLInputElement;
    cb.checked = true;
    cb.dispatchEvent(new Event("change"));
    fixture.detectChanges();

    expect(fixture.componentInstance.email).toBe("new@example.com");
    expect(fixture.componentInstance.accepted).toBe(true);
  });
});

describe("Batch 2D: JsForm Multi-Step Wizard", () => {
  it("validates steps with clickable JsAlert summary, runs conditional show/hide, advances steps, and submits", () => {
    const fixture = TestBed.createComponent(MultiStepFormHost);
    fixture.detectChanges();

    // Initially company is hidden
    expect(fixture.nativeElement.textContent).not.toContain("Company");

    // Clicking Next with empty email fails validation and shows JsAlert error summary
    const nextBtn = Array.from(
      fixture.nativeElement.querySelectorAll("button.js-nav-item__trigger") as NodeListOf<HTMLButtonElement>
    ).find((b) => b.textContent?.includes("Next"))!;
    nextBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector(".js-form__errors")).toBeTruthy();
    expect(fixture.nativeElement.querySelector(".js-form__error-link")?.textContent).toContain("Email: Required");

    // Fill valid email
    const emailInput = fixture.nativeElement.querySelector('input[type="email"]') as HTMLInputElement;
    emailInput.value = "ada@example.com";
    emailInput.dispatchEvent(new Event("input"));
    fixture.detectChanges();

    // Select Business -> reveals Company field
    const selectTrigger = fixture.nativeElement.querySelector('button[role="combobox"]');
    selectTrigger.click();
    fixture.detectChanges();
    const businessOpt = Array.from(
      fixture.nativeElement.querySelectorAll('[role="option"]') as NodeListOf<HTMLButtonElement>
    ).find((o) => o.textContent?.includes("Business"))!;
    businessOpt.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain("Company");
    const companyInput = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
    companyInput.value = "Analytical Engine Co";
    companyInput.dispatchEvent(new Event("input"));
    fixture.detectChanges();

    // Advance to step 2
    nextBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.stepChanges).toEqual([1]);
    expect(fixture.nativeElement.querySelector('[aria-current="step"]')?.textContent).toContain("Step 2");

    // Submit form
    const formEl = fixture.nativeElement.querySelector("form");
    formEl.dispatchEvent(new Event("submit", { cancelable: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.submitted).toEqual([
      { name: "email", value: "ada@example.com" },
      { name: "accountType", value: "business" },
      { name: "company", value: "Analytical Engine Co" },
      { name: "plan", value: "free" },
    ]);
  });
});
