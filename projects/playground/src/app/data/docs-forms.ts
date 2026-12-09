import { DemoJsForm } from "../components/demos/demo-js-form.component";
import { DemoJsInputCheckbox } from "../components/demos/demo-js-input-checkbox.component";
import { DemoJsInputRadio } from "../components/demos/demo-js-input-radio.component";
import { DemoJsInput } from "../components/demos/demo-js-input.component";
import type { ComponentDocEntry } from "./docs-types";

export const formsDocs: ComponentDocEntry[] = [
  {
    name: "JsInput",
    selector: "js-input",
    slug: "js-input",
    category: "forms",
    categoryLabel: "Forms & Inputs",
    icon: "check-circle",
    summary: "Unified text, textarea, autocomplete, and WAI-ARIA select combobox with CVA support.",
    description:
      "Supports signal [(value)] AND Angular ControlValueAccessor (Reactive Forms + [(ngModel)]), floating labels, adornments, custom WAI-ARIA Select-Only Combobox, and role='alert' errors.",
    importSnippet: `import { JsInput } from '@steelmasterj/js-components-angular';`,
    usageSnippet: `<js-input [(value)]="email" type="email" label="Work Email" placeholder="you@company.com" />\n<!-- Or Reactive Forms: -->\n<js-input formControlName="email" type="email" label="Work Email" />`,
    accessibilityNotes: [
      "Explicit <label [for]> association, aria-invalid, and aria-describedby linking hint or role='alert' error.",
      "type='select' implements WAI-ARIA Select-Only Combobox with Arrow, Home, End, Enter, Space, Escape, and type-ahead.",
      "Dropdown automatically flips within the viewport via computeDropdownPlacement.",
    ],
    inputs: [
      { name: "value (model / CVA)", type: "string | number", defaultVal: "''", description: "Bound via [(value)], formControlName, or [(ngModel)]." },
      { name: "type", type: "'text' | 'email' | 'number' | 'password' | 'textarea' | 'select' | ...", defaultVal: "'text'", description: "Control mode or HTML input type." },
      { name: "items", type: "JsInputOption[]", defaultVal: "[]", description: "Options for select or autocomplete combobox." },
      { name: "label / labelTop / labelPlaceholder / placeholder", type: "string / boolean", defaultVal: "'' / true / false / ''", description: "Label placement and floating label options." },
      { name: "error / invalid / hint / disabled", type: "string / boolean", defaultVal: "'' / false / '' / false", description: "Validation and disabled states." },
      { name: "size / theme / dropSize / dropTheme / dropRight", type: "string / boolean", defaultVal: "'md' / 'light' / 'auto' / '' / false", description: "Sizing, theming, and dropdown positioning." },
      { name: "name / autocomplete / required / readonly / min / max / pattern", type: "native attrs", defaultVal: "—", description: "Forwarded directly to the underlying native control." },
    ],
    outputs: [
      { name: "inputChange", payload: "JsInputChangeEvent", description: "Emitted on committed change or option selection." },
      { name: "optionSelect", payload: "JsInputOption", description: "Emitted when a select/autocomplete option is chosen." },
      { name: "inputFocus / inputBlur", payload: "FocusEvent", description: "Emitted on control focus and blur." },
    ],
    slots: [
      { name: "[js-icon] / jsSlot='icon'", description: "Leading icon adornment." },
      { name: "[js-prefix] / [js-suffix]", description: "Inline prefix or suffix adornments." },
      { name: "[js-action] / jsSlot='action'", description: "Trailing action icon." },
    ],
    demoComponent: DemoJsInput,
  },
  {
    name: "JsInputCheckbox",
    selector: "js-input-checkbox",
    slug: "js-input-checkbox",
    category: "forms",
    categoryLabel: "Forms & Inputs",
    icon: "check",
    summary: "Semantic fieldset/legend checkbox grid or single boolean checkbox with CVA support.",
    description:
      "Renders a responsive multi-column checkbox group (displaying selection count in the legend) when items are provided, or a single boolean checkbox when items is empty.",
    importSnippet: `import { JsInputCheckbox } from '@steelmasterj/js-components-angular';`,
    usageSnippet: `<js-input-checkbox [(value)]="roles" label="Roles" [items]="roleOptions" layout="cols-2" />`,
    accessibilityNotes: [
      "Group mode uses semantic <fieldset> and <legend> with aria-invalid and aria-describedby.",
      "Multi-column layouts collapse cleanly to 1 column at <= 520px.",
    ],
    inputs: [
      { name: "value (model / CVA)", type: "boolean | Array<string | number>", defaultVal: "[]", description: "Selected values array (group) or boolean (single)." },
      { name: "items", type: "JsCheckboxOption[]", defaultVal: "[]", description: "Checkbox options; empty renders single boolean checkbox." },
      { name: "label / layout / size / theme", type: "string", defaultVal: "'' / 'cols-auto' / 'md' / 'light'", description: "Label, grid layout, sizing, and theme." },
      { name: "error / invalid / hint / disabled", type: "string / boolean", defaultVal: "'' / false / '' / false", description: "Validation and disabled states." },
    ],
    outputs: [{ name: "checkboxChange", payload: "JsCheckboxChangeEvent", description: "Emitted when toggled." }],
    slots: [{ name: "[js-icon] / jsSlot='icon'", description: "Leading group icon." }],
    demoComponent: DemoJsInputCheckbox,
  },
  {
    name: "JsInputRadio",
    selector: "js-input-radio",
    slug: "js-input-radio",
    category: "forms",
    categoryLabel: "Forms & Inputs",
    icon: "check-circle",
    summary: "Semantic fieldset/legend radio group and accessible swatch dots mode with CVA support.",
    description:
      "Provides standard radio lists and visual color/image swatch dots while keeping full keyboard radio navigation and screen-reader labels.",
    importSnippet: `import { JsInputRadio } from '@steelmasterj/js-components-angular';`,
    usageSnippet: `<js-input-radio [(value)]="accent" label="Accent" [dots]="true" [items]="swatches" />`,
    accessibilityNotes: [
      "Uses <fieldset>/<legend> and shared native radio group name for arrow-key selection.",
      "Dots mode preserves accessible labels via .js-sr-only and focus-visible rings.",
    ],
    inputs: [
      { name: "value (model / CVA)", type: "string | number | boolean", defaultVal: "''", description: "Selected radio value." },
      { name: "items", type: "JsRadioOption[]", defaultVal: "[]", description: "Radio options (label, value, color, img, disabled)." },
      { name: "dots", type: "boolean", defaultVal: "false", description: "Enables circular color/image swatch mode." },
      { name: "name / label / size / theme", type: "string", defaultVal: "auto / '' / 'md' / 'light'", description: "Radio group name, legend, size, and theme." },
    ],
    outputs: [{ name: "radioChange", payload: "JsRadioChangeEvent", description: "Emitted on radio selection." }],
    slots: [],
    demoComponent: DemoJsInputRadio,
  },
  {
    name: "JsForm",
    selector: "js-form",
    slug: "js-form",
    category: "forms",
    categoryLabel: "Forms & Inputs",
    icon: "list-ul",
    summary: "Schema-driven single or multi-step wizard with clickable JsAlert validation summary.",
    description:
      "Builds accessible 12-column responsive forms and multi-step wizards from a declarative JsFormSchema with conditional show/hide rules, inline alerts, status banners, validation, and reset.",
    importSnippet: `import { JsForm } from '@steelmasterj/js-components-angular';`,
    usageSnippet: `<js-form [(schema)]="formSchema" (formSubmit)="onSubmit($event)" />`,
    accessibilityNotes: [
      "Validation summary renders inside a focusable danger JsAlert with clickable links that jump focus directly to invalid inputs.",
      "Multi-step indicator uses <ol aria-label='Form steps'> with aria-current='step' and screen-reader progress text.",
      "12-column field grid automatically collapses to a single column below 640px.",
    ],
    inputs: [
      { name: "schema (model)", type: "JsFormSchema", defaultVal: "{ steps: [], items: [] }", description: "Two-way bound form steps, fields, and custom buttons." },
      { name: "status", type: "JsFormStatus | null", defaultVal: "null", description: "Optional top JsAlert status banner." },
      { name: "submitting", type: "boolean", defaultVal: "false", description: "Disables buttons and sets aria-busy='true'." },
      { name: "buttonsSticky / resetButton / resetOnSubmit / novalidate", type: "boolean", defaultVal: "false / true / false / false", description: "Form behavior toggles." },
      { name: "submitButtonLabel / nextButtonLabel / backButtonLabel / resetButtonLabel", type: "string", defaultVal: "'Submit' / 'Next' / 'Back' / 'Reset'", description: "Action button labels." },
      { name: "size / theme / parseMarkdown", type: "string / boolean", defaultVal: "'md' / 'light' / ''", description: "Default control sizing, theme, and markdown parsing." },
    ],
    outputs: [
      { name: "formSubmit", payload: "JsFormSubmitEntry[]", description: "Emitted with validated [{ name, value }] payload." },
      { name: "formReset", payload: "void", description: "Emitted when reset to initial defaults." },
      { name: "stepChange", payload: "number", description: "Emitted when navigating between wizard steps." },
      { name: "fieldChange", payload: "JsFormFieldChangeEvent", description: "Emitted on any field update." },
      { name: "dismissStatus", payload: "void", description: "Emitted when status banner is dismissed." },
    ],
    slots: [{ name: "jsSlot='field-<name>'", description: "Custom field renderer for type: 'custom' items." }],
    demoComponent: DemoJsForm,
  },
];
