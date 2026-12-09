import { Component, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import {
  JsIcon,
  JsInput,
  type JsInputOption,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-input",
  standalone: true,
  imports: [JsIcon, JsInput, ReactiveFormsModule],
  template: `
    <div class="pg-stack">
      <div class="pg-card">
        <h3>Text, Autocomplete Combobox (Arrow/Enter/Esc + Viewport Flip), Select &amp; Textarea</h3>
        <div class="pg-grid-2">
          <js-input
            [(value)]="demoText"
            label="Full Name"
            placeholder="Jane Doe"
            icon="search"
            hint="Native input attributes like maxlength=40 and autocomplete are forwarded directly."
            [maxlength]="40"
            autocomplete="name"
          />
          <js-input
            [(value)]="demoCombo"
            label="Framework (Autocomplete)"
            placeholder="Type or focus to search..."
            [items]="comboItems"
            dropTheme="light"
            hint="Use ArrowDown/ArrowUp, Enter, or Escape."
          />
          <js-input
            [(value)]="demoSelect"
            type="select"
            label="Role"
            placeholder="Select a role..."
            [items]="roleItems"
          />
          <js-input
            [(value)]="demoTextarea"
            type="textarea"
            label="Bio"
            [rows]="3"
            placeholder="Write a short summary..."
          />
        </div>
      </div>

      <div class="pg-card">
        <h3>States &amp; Variants (Error + role="alert", Floating Label, Custom SVG [js-icon], Notify, Disabled &amp; Dark)</h3>
        <div class="pg-grid-2">
          <js-input
            [(value)]="demoInvalid"
            type="email"
            label="Work Email"
            placeholder="name@company.com"
            [invalid]="true"
            error="Please enter a valid work email address."
          />
          <js-input
            [(value)]="demoFloat"
            label="Floating Label"
            [labelPlaceholder]="true"
            [notifyCount]="3"
            notifyColor="blue"
          >
            <js-icon js-icon color="#1d6f90">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </js-icon>
          </js-input>
          <js-input
            value="Read-only value"
            label="Disabled Input"
            [disabled]="true"
            size="sm"
          />
          <div class="pg-dark-strip pg-dark-strip--flush">
            <js-input
              [(value)]="demoDarkInput"
              label="Dark Theme Input"
              theme="dark"
              placeholder="Type in dark mode..."
              icon="bell"
            />
          </div>
        </div>
      </div>

      <div class="pg-card">
        <h3>Angular Reactive Forms (<code>ControlValueAccessor</code>)</h3>
        <div class="pg-grid-2">
          <js-input
            [formControl]="reactiveControl"
            label="FormControl Bound Input"
            placeholder="Syncs with FormControl..."
            hint="Works with formControl, formControlName, and [(ngModel)]."
          />
          <div class="pg-chip" style="border-radius: var(--js-radius-md); align-self: center;">
            FormControl value: <strong>{{ reactiveControl.value }}</strong>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DemoJsInput {
  readonly demoText = signal<string | number>("");
  readonly demoCombo = signal<string | number>("");
  readonly demoSelect = signal<string | number>("");
  readonly demoTextarea = signal<string | number>("");
  readonly demoInvalid = signal<string | number>("not-an-email");
  readonly demoFloat = signal<string | number>("Floating active");
  readonly demoDarkInput = signal<string | number>("");
  readonly reactiveControl = new FormControl("Angular 21 Signals", { nonNullable: true });

  readonly comboItems: JsInputOption[] = [
    { label: "Angular 21", subLabel: "Standalone OnPush Signals" },
    { label: "ng-packagr", subLabel: "Angular Package Format builder" },
    { label: "Vitest", subLabel: "Fast unit test runner" },
    { label: "Vanilla CSS", subLabel: "Custom properties, zero Sass" },
  ];

  readonly roleItems: JsInputOption[] = [
    { label: "Frontend Engineer", value: "fe" },
    { label: "Accessibility Lead", value: "a11y" },
    { label: "Design Systems", value: "ds" },
  ];
}
