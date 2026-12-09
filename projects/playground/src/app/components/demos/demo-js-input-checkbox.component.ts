import { Component, signal } from "@angular/core";
import {
  JsInputCheckbox,
  type JsCheckboxOption,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-input-checkbox",
  standalone: true,
  imports: [JsInputCheckbox],
  template: `
    <div class="pg-grid-2">
      <div class="pg-card">
        <h3>Checkbox Group (layout="cols-2", selected: {{ selectedSummary() }})</h3>
        <js-input-checkbox
          [(value)]="demoChecks"
          label="Enabled Features"
          icon="check"
          layout="cols-2"
          [items]="featureItems"
          hint="Multi-column layouts collapse cleanly to 1 column on mobile."
        />
      </div>

      <div class="pg-card">
        <h3>Single Boolean Checkbox &amp; Error State (checked={{ demoSingleCheck() }})</h3>
        <div class="pg-stack">
          <js-input-checkbox
            [(value)]="demoSingleCheck"
            label="I agree to the *terms* and privacy policy"
            [parseMarkdown]="true"
            [error]="demoSingleCheck() ? '' : 'Acceptance is required to continue.'"
          />
          <div class="pg-dark-strip pg-dark-strip--flush">
            <js-input-checkbox
              [(value)]="demoDarkChecks"
              label="Dark Theme Options"
              theme="dark"
              layout="rows"
              [items]="darkItems"
            />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DemoJsInputCheckbox {
  readonly demoChecks = signal<boolean | (string | number)[]>(["kb", "contrast"]);
  readonly demoSingleCheck = signal<boolean | (string | number)[]>(true);
  readonly demoDarkChecks = signal<boolean | (string | number)[]>(["email"]);

  readonly featureItems: JsCheckboxOption[] = [
    { label: "Keyboard Nav", value: "kb" },
    { label: "WCAG AA Contrast", value: "contrast" },
    { label: "Vanilla CSS", value: "css" },
    { label: "SSR Safe (disabled)", value: "ssr", disabled: true },
  ];

  readonly darkItems: JsCheckboxOption[] = [
    { label: "Email", value: "email" },
    { label: "SMS", value: "sms" },
  ];

  selectedSummary(): string {
    const val = this.demoChecks();
    return Array.isArray(val) && val.length ? val.join(", ") : "none";
  }
}
