import {
  DOCUMENT,
  NgComponentOutlet,
  NgTemplateOutlet,
  isPlatformBrowser,
} from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type {
  JsCheckboxOption,
  JsControlSize,
  JsFormField,
  JsFormFieldChangeEvent,
  JsFormSchema,
  JsFormStatus,
  JsFormStep,
  JsFormSubmitEntry,
  JsInputOption,
  JsNavItemData,
  JsParseMarkdown,
  JsRadioOption,
  JsTheme,
} from "../../types";
import { createUid } from "../../utils/uid";
import { JsAlert } from "../alert/alert.component";
import { JsIcon } from "../icon/icon.component";
import { JsInputCheckbox } from "../input-checkbox/input-checkbox.component";
import { JsInputRadio } from "../input-radio/input-radio.component";
import { JsInput } from "../input/input.component";
import { JsMarkdown } from "../markdown/markdown.component";
import { JsNavItem } from "../nav-item/nav-item.component";
import { JsPanelNav } from "../panel-nav/panel-nav.component";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormErrorEntry {
  fieldId: string;
  name: string;
  label: string;
  error: string;
}

@Component({
  selector: "js-form",
  standalone: true,
  imports: [
    JsAlert,
    JsIcon,
    JsMarkdown,
    JsNavItem,
    JsPanelNav,
    JsInput,
    JsInputRadio,
    JsInputCheckbox,
    NgComponentOutlet,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      [class]="'js-form js-form--' + theme()"
      [attr.novalidate]="novalidate() ? '' : null"
      [attr.aria-busy]="isSubmitting() ? 'true' : null"
      (submit)="handleSubmit($event)"
    >
      @if (status(); as st) {
        <js-alert
          class="js-form__status"
          [type]="st.type || 'info'"
          [variant]="st.variant || 'soft'"
          [theme]="theme()"
          [title]="st.title || ''"
          [message]="st.message || ''"
          [icon]="st.icon || ''"
          [dismissible]="!!st.dismissible"
          [parseMarkdown]="parseMarkdown()"
          (dismiss)="dismissStatus.emit()"
        />
      }

      @if (errors().length) {
        <js-alert
          #errorSummaryRef
          class="js-form__errors"
          type="danger"
          [theme]="theme()"
          [title]="errorSummaryTitle()"
          [alertTabindex]="-1"
        >
          <ul class="js-form__errors-list">
            @for (err of errors(); track err.fieldId || $index) {
              <li>
                <a
                  [attr.href]="'#' + err.fieldId"
                  class="js-form__error-link"
                  (click)="onErrorLinkClick($event, err.fieldId)"
                >
                  {{ err.label || err.name }}: {{ err.error }}
                </a>
              </li>
            }
          </ul>
        </js-alert>
      }

      @if (totalSteps() > 1) {
        <output class="js-sr-only" aria-live="polite" aria-atomic="true">
          {{ stepAnnouncement() }}
        </output>
      }

      @if (activeStepMeta(); as stepMeta) {
        @if (stepMeta.label || totalSteps() > 1) {
          <header class="js-form__header">
            <div class="js-form__step-bar">
              @if (stepMeta.label) {
                @switch (headingLevel()) {
                  @case (1) { <h1 #stepTitleRef tabindex="-1" class="js-form__step-title">{{ stepMeta.label }}</h1> }
                  @case (2) { <h2 #stepTitleRef tabindex="-1" class="js-form__step-title">{{ stepMeta.label }}</h2> }
                  @case (4) { <h4 #stepTitleRef tabindex="-1" class="js-form__step-title">{{ stepMeta.label }}</h4> }
                  @case (5) { <h5 #stepTitleRef tabindex="-1" class="js-form__step-title">{{ stepMeta.label }}</h5> }
                  @case (6) { <h6 #stepTitleRef tabindex="-1" class="js-form__step-title">{{ stepMeta.label }}</h6> }
                  @default { <h3 #stepTitleRef tabindex="-1" class="js-form__step-title">{{ stepMeta.label }}</h3> }
                }
              }
              @if (totalSteps() > 1) {
                <ol class="js-form__steps" aria-label="Form steps">
                  @for (sm of normalizedSteps(); track $index; let sIdx = $index) {
                    <li
                      class="js-form__step-dot"
                      [class.js-form__step-dot--active]="sIdx === currentStep()"
                      [class.js-form__step-dot--done]="sIdx < currentStep()"
                      [attr.aria-current]="sIdx === currentStep() ? 'step' : null"
                      [attr.title]="sm.label || 'Step ' + (sIdx + 1)"
                    >
                      <span class="js-sr-only">
                        Step {{ sIdx + 1 }}{{ sm.label ? ': ' + sm.label : '' }}
                        {{
                          sIdx === currentStep()
                            ? ' (current)'
                            : sIdx < currentStep()
                              ? ' (completed)'
                              : ''
                        }}
                      </span>
                    </li>
                  }
                </ol>
              }
            </div>

            @if (stepMeta.subLabel) {
              <div class="js-form__step-details">
                @if (stepMeta.icon) {
                  <js-icon [name]="stepMeta.icon" class="js-form__step-icon" />
                }
                <p class="js-form__step-sub">{{ stepMeta.subLabel }}</p>
              </div>
            }
          </header>
        }
      }

      @if (activeStepItemIndices().length) {
        <fieldset class="js-form__fieldset">
          <legend class="js-sr-only">
            {{ activeStepMeta().label || 'Form fields' }}
          </legend>

          <div class="js-form__grid">
            @for (idx of activeStepItemIndices(); track items()[idx].name || idx) {
              @let item = items()[idx];
              @if (!item.hide) {
                <div
                  class="js-form__field"
                  [style.--js-form-span]="item.span || '1 / -1'"
                >
                  @if (item.header) {
                    <div class="js-form__section-header">
                      <js-markdown
                        [val]="item.label || ''"
                        [parse]="!!(item.parseMarkdown || parseMarkdown())"
                      />
                    </div>
                  } @else if (item.type === 'alert') {
                    <js-alert
                      [type]="item.alertType || item.status || 'info'"
                      [variant]="item.variant || 'soft'"
                      [theme]="item.theme || theme()"
                      [size]="item.size === 'sm' ? 'sm' : 'md'"
                      [title]="item.title || ''"
                      [message]="item.message || item.label || ''"
                      [icon]="item.icon || ''"
                      [hideIcon]="!!item.hideIcon"
                      [dismissible]="!!item.dismissible"
                      [parseMarkdown]="item.parseMarkdown || parseMarkdown()"
                      (dismiss)="onDismissInlineAlert(idx)"
                    />
                  } @else if (item.type === 'custom' && item.name && slotMap()['field-' + item.name]; as fieldTpl) {
                    <ng-container
                      [ngTemplateOutlet]="fieldTpl"
                      [ngTemplateOutletContext]="{
                        $implicit: item,
                        item: item,
                        index: idx,
                        id: fieldDomId(idx),
                        update: fieldUpdater(idx)
                      }"
                    />
                  } @else if (item.type === 'custom' && item.component; as customComp) {
                    <ng-container
                      *ngComponentOutlet="customComp; inputs: customInputs(item, idx)"
                    />
                  } @else if (item.type === 'checkbox') {
                    <js-input-checkbox
                      [id]="fieldDomId(idx)"
                      [uid]="idx"
                      [size]="item.size || size()"
                      [theme]="item.theme || theme()"
                      [value]="checkboxValue(item.value)"
                      [label]="item.label || ''"
                      [items]="checkboxItems(item)"
                      [layout]="item.layout || 'cols-auto'"
                      [hint]="item.hint || item.tip || ''"
                      [invalid]="!!item.invalid"
                      [error]="item.error || ''"
                      [disabled]="!!item.disabled"
                      [parseMarkdown]="item.parseMarkdown || parseMarkdown()"
                      (valueChange)="onFieldUpdate(idx, $event)"
                      (checkboxChange)="onFieldChange(idx)"
                    />
                  } @else if (item.type === 'radio') {
                    <js-input-radio
                      [id]="fieldDomId(idx)"
                      [uid]="idx"
                      [size]="item.size || size()"
                      [theme]="item.theme || theme()"
                      [value]="radioValue(item.value)"
                      [label]="item.label || ''"
                      [items]="radioItems(item)"
                      [dots]="!!item.dots"
                      [hint]="item.hint || item.tip || ''"
                      [invalid]="!!item.invalid"
                      [error]="item.error || ''"
                      [disabled]="!!item.disabled"
                      [parseMarkdown]="item.parseMarkdown || parseMarkdown()"
                      (valueChange)="onFieldUpdate(idx, $event)"
                      (radioChange)="onFieldChange(idx)"
                    />
                  } @else {
                    <js-input
                      [id]="fieldDomId(idx)"
                      [uid]="idx"
                      [size]="item.size || size()"
                      [theme]="item.theme || theme()"
                      [type]="item.type || 'text'"
                      [value]="inputValue(item.value)"
                      [label]="item.label || ''"
                      [labelTop]="item.labelTop !== undefined ? item.labelTop : true"
                      [labelPlaceholder]="!!item.labelPlaceholder"
                      [placeholder]="item.placeholder || ''"
                      [items]="inputItems(item)"
                      [icon]="item.icon || ''"
                      [step]="item.step || '1'"
                      [rows]="item.rows || 3"
                      [hint]="item.hint || item.tip || ''"
                      [required]="!item.optional"
                      [invalid]="!!item.invalid"
                      [error]="item.error || ''"
                      [disabled]="!!item.disabled"
                      [parseMarkdown]="item.parseMarkdown || parseMarkdown()"
                      (valueChange)="onFieldUpdate(idx, $event)"
                      (inputChange)="onFieldChange(idx)"
                    />
                  }
                </div>
              }
            }
          </div>
        </fieldset>
      }

      <div
        class="js-form__actions"
        [class.js-form__actions--sticky]="buttonsSticky()"
      >
        @if (schema().buttons; as btns) {
          <js-panel-nav
            class="js-form__custom-actions"
            ariaLabel="Custom form actions"
            [layout]="btns.layout || 'row'"
            [size]="btns.size || 'md'"
            [theme]="btns.theme || ''"
            [items]="btns.items || []"
          />
        }

        <div class="js-form__nav-actions">
          @if (resetButton()) {
            <js-nav-item
              theme="light"
              size="sm"
              [disabled]="isSubmitting()"
              [item]="resetBtnItem()"
            />
          }
          <span class="js-form__spacer" aria-hidden="true"></span>
          @if (currentStep() > 0) {
            <js-nav-item
              theme="light"
              size="sm"
              [disabled]="isSubmitting()"
              [item]="backBtnItem()"
            />
          }
          @if (currentStep() < totalSteps() - 1) {
            <js-nav-item
              theme="blue"
              size="sm"
              [disabled]="isSubmitting()"
              [item]="nextBtnItem()"
            />
          } @else {
            <js-nav-item
              theme="blue"
              size="sm"
              [disabled]="isSubmitting()"
              [item]="submitBtnItem()"
            />
          }
        </div>
      </div>
    </form>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }

    .js-form {
      display: flex;
      flex-direction: column;
      gap: var(--js-space-4);
      width: 100%;
      font-family: var(--js-font-family);
      color: var(--js-color-text);
    }

    .js-form__errors-list {
      margin: 0;
      padding-inline-start: 1.25rem;
      font-size: var(--js-font-size-sm);
    }

    .js-form__error-link {
      color: inherit;
      text-decoration: underline;
    }

    .js-form__error-link:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: 2px;
    }

    .js-form__header {
      display: flex;
      flex-direction: column;
      gap: var(--js-space-2);
    }

    .js-form__step-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--js-space-2);
    }

    .js-form__step-title {
      margin: 0;
      font-size: var(--js-font-size-lg);
      font-weight: 700;
    }

    .js-form__steps {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .js-form__step-dot {
      width: 0.7rem;
      height: 0.7rem;
      border-radius: 50%;
      background-color: var(--js-color-border-strong);
      transition: background-color var(--js-transition-fast),
        transform var(--js-transition-fast);
    }

    .js-form__step-dot--active {
      background-color: var(--js-color-primary);
      transform: scale(1.2);
    }

    .js-form__step-dot--done {
      background-color: var(--js-color-success);
    }

    .js-form__step-details {
      display: flex;
      align-items: center;
      gap: var(--js-space-3);
      padding: var(--js-space-3) var(--js-space-4);
      border-radius: var(--js-radius-md);
      background-color: var(--js-color-primary-soft);
      color: var(--js-color-primary-hover);
    }

    .js-form__step-icon {
      font-size: 1.75rem;
      flex-shrink: 0;
    }

    .js-form__step-sub {
      margin: 0;
      font-size: var(--js-font-size-sm);
      font-weight: 500;
    }

    .js-form__fieldset {
      margin: 0;
      padding: 0;
      border: 0;
      min-width: 0;
    }

    .js-form__grid {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: var(--js-space-4);
      align-items: start;
    }

    .js-form__field {
      min-width: 0;
    }

    .js-form__section-header {
      font-size: var(--js-font-size-md);
      font-weight: 700;
      padding-bottom: var(--js-space-1);
      border-bottom: 1px solid var(--js-color-divider);
    }

    .js-form__actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--js-space-2);
      padding-top: var(--js-space-2);
    }

    .js-form__actions--sticky {
      position: sticky;
      bottom: 0;
      z-index: var(--js-z-sticky);
      padding: var(--js-space-2) var(--js-space-3);
      border-radius: var(--js-radius-md);
      background-color: color-mix(in srgb, var(--js-color-surface) 92%, transparent);
      backdrop-filter: blur(6px);
      border: 1px solid var(--js-color-border);
    }

    .js-form__nav-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--js-space-2);
      flex: 1 1 auto;
    }

    .js-form__spacer {
      flex: 1 1 auto;
    }

    /* Dark theme */
    .js-form--dark {
      color: var(--js-color-text-inverse);
    }

    .js-form--dark .js-form__step-details {
      background-color: var(--js-color-surface-dark-hover);
      color: var(--js-color-text-inverse);
    }

    .js-form--dark .js-form__section-header {
      border-bottom-color: var(--js-color-divider-dark);
    }

    .js-form--dark .js-form__actions--sticky {
      background-color: color-mix(in srgb, var(--js-color-surface-dark) 92%, transparent);
      border-color: var(--js-color-divider-dark);
    }

    .js-form__field {
      grid-column: var(--js-form-span, 1 / -1);
      min-width: 0;
    }

    @media (max-width: 640px) {
      .js-form__grid {
        grid-template-columns: 1fr;
      }

      .js-form__field {
        grid-column: 1 / -1;
      }
    }
  `,
})
export class JsForm {
  readonly schema = model<JsFormSchema>({ steps: [], items: [] });
  readonly buttonsSticky = input<boolean>(false);
  readonly size = input<JsControlSize>("md");
  readonly submitButtonLabel = input<string>("Submit");
  readonly nextButtonLabel = input<string>("Next");
  readonly backButtonLabel = input<string>("Back");
  readonly resetButtonLabel = input<string>("Reset");
  readonly resetButton = input<boolean>(true);
  readonly resetOnSubmit = input<boolean>(false);
  readonly novalidate = input<boolean>(false);
  readonly theme = input<JsTheme>("light");
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly status = input<JsFormStatus | null>(null);
  readonly submitting = input<boolean>(false);
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(3);

  readonly formSubmit = output<JsFormSubmitEntry[]>();
  readonly formReset = output<void>();
  readonly stepChange = output<number>();
  readonly fieldChange = output<JsFormFieldChangeEvent>();
  readonly dismissStatus = output<void>();

  private readonly formUid = createUid("js-form");
  protected readonly errors = signal<FormErrorEntry[]>([]);
  protected readonly currentStep = signal(0);
  protected readonly stepAnnouncement = signal("");
  private readonly pendingErrorFocus = signal(false);
  private readonly pendingStepFocus = signal(false);
  private readonly internalSubmitting = signal(false);
  private defaultValues: unknown[] = [];
  private defaultsCaptured = false;

  private readonly errorSummaryRef = viewChild<JsAlert>("errorSummaryRef");
  private readonly stepTitleRef = viewChild<ElementRef<HTMLElement>>("stepTitleRef");
  private readonly slots = contentChildren(JsSlotDirective);
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));
  protected readonly isSubmitting = computed(
    () => this.submitting() || this.internalSubmitting()
  );

  protected readonly items = computed<JsFormField[]>(() =>
    Array.isArray(this.schema()?.items) ? this.schema().items : []
  );

  protected readonly normalizedSteps = computed<JsFormStep[]>(() => {
    const steps = this.schema()?.steps;
    if (Array.isArray(steps) && steps.length > 0) {
      return steps;
    }
    return [{ label: "" }];
  });

  protected readonly totalSteps = computed(() => this.normalizedSteps().length);

  protected readonly stepBuckets = computed<number[][]>(() => {
    const buckets: number[][] = [];
    const total = this.items().length;
    let prevEnd = 0;
    for (const step of this.normalizedSteps()) {
      const start = prevEnd;
      const end = step.end ? step.end - 1 : total - 1;
      const indices: number[] = [];
      for (let i = start; i <= end && i < total; i += 1) {
        indices.push(i);
      }
      buckets.push(indices);
      prevEnd = step.end || total;
    }
    return buckets;
  });

  protected readonly activeStepMeta = computed(
    () => this.normalizedSteps()[this.currentStep()] || null
  );

  protected readonly activeStepItemIndices = computed(
    () => this.stepBuckets()[this.currentStep()] || []
  );

  protected readonly errorSummaryTitle = computed(() => {
    const len = this.errors().length;
    return `Please fix the following ${len === 1 ? "issue" : "issues"}:`;
  });

  protected readonly resetBtnItem = computed<JsNavItemData>(() => ({
    label: this.resetButtonLabel(),
    button: "button",
    onClick: () => this.reset(),
  }));

  protected readonly backBtnItem = computed<JsNavItemData>(() => ({
    label: this.backButtonLabel(),
    button: "button",
    onClick: () => this.back(),
  }));

  protected readonly nextBtnItem = computed<JsNavItemData>(() => ({
    label: this.nextButtonLabel(),
    button: "button",
    onClick: () => this.next(),
  }));

  protected readonly submitBtnItem = computed<JsNavItemData>(() => ({
    label: this.submitButtonLabel(),
    button: "submit",
    wait: this.isSubmitting(),
  }));

  constructor() {
    effect(() => {
      const list = this.items();
      if (!this.defaultsCaptured && list.length > 0) {
        this.defaultsCaptured = true;
        this.snapshotDefaults(list);
      }
    });

    effect(() => {
      if (!this.pendingErrorFocus()) return;
      const summary = this.errorSummaryRef();
      if (summary && this.errors().length > 0) {
        this.pendingErrorFocus.set(false);
        if (isPlatformBrowser(this.platformId)) {
          summary.focus();
        }
      }
    });

    effect(() => {
      if (!this.pendingStepFocus()) return;
      const titleEl = this.stepTitleRef()?.nativeElement;
      this.pendingStepFocus.set(false);
      if (isPlatformBrowser(this.platformId) && titleEl && typeof titleEl.focus === "function") {
        titleEl.focus();
      }
    });
  }

  private snapshotDefaults(list: JsFormField[]): void {
    this.defaultValues = list.map((item) => {
      if (item.header || item.type === "alert") return undefined;
      return Array.isArray(item.value) ? [...item.value] : item.value;
    });
  }

  protected fieldDomId(idx: number): string {
    const item = this.items()[idx];
    if (item && item.id) return item.id;
    return `${this.formUid}-f-${idx}`;
  }

  protected inputValue(val: unknown): string | number {
    if (typeof val === "number" || typeof val === "string") return val;
    return val == null ? "" : String(val);
  }

  protected checkboxValue(val: unknown): boolean | Array<string | number> {
    if (Array.isArray(val)) return val as Array<string | number>;
    return Boolean(val);
  }

  protected radioValue(val: unknown): string | number | boolean {
    if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
      return val;
    }
    return "";
  }

  protected inputItems(item: JsFormField): JsInputOption[] {
    return (item.items || []) as JsInputOption[];
  }

  protected checkboxItems(item: JsFormField): JsCheckboxOption[] {
    return (item.items || []) as JsCheckboxOption[];
  }

  protected radioItems(item: JsFormField): JsRadioOption[] {
    return (item.items || []) as JsRadioOption[];
  }

  protected customInputs(item: JsFormField, idx: number): Record<string, unknown> {
    return {
      ...(item.props || {}),
      id: this.fieldDomId(idx),
      uid: idx,
      value: item.value,
    };
  }

  protected fieldUpdater(idx: number): (val: unknown) => void {
    return (val: unknown) => this.onFieldUpdate(idx, val);
  }

  protected onErrorLinkClick(event: MouseEvent, domId: string): void {
    event.preventDefault();
    this.focusField(domId);
  }

  focusField(domId: string): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.doc.getElementById(domId);
    if (!el) return;
    if (
      typeof el.focus === "function" &&
      ["INPUT", "SELECT", "TEXTAREA", "BUTTON"].includes(el.tagName)
    ) {
      el.focus();
    } else {
      const input = el.querySelector<HTMLElement>(
        "input, select, textarea, button"
      );
      if (input && typeof input.focus === "function") {
        input.focus();
      }
    }
  }

  private updateItems(mutator: (items: JsFormField[]) => void): void {
    const current = this.schema();
    const clonedItems = (current.items || []).map((item) => ({ ...item }));
    mutator(clonedItems);
    this.schema.set({ ...current, items: clonedItems });
  }

  private applyActionsInPlace(items: JsFormField[], source: JsFormField): void {
    if (!Array.isArray(source.actions)) return;
    for (const act of source.actions) {
      const target = items.find((it) => it.name === act.name);
      if (!target) continue;
      if (act.action === "show") {
        target.hide = act.value !== source.value;
      } else if (act.action === "hide") {
        target.hide = act.value === source.value;
      }
    }
  }

  protected onDismissInlineAlert(idx: number): void {
    this.updateItems((items) => {
      if (items[idx]) {
        items[idx].hide = true;
      }
    });
  }

  protected onFieldUpdate(idx: number, val: unknown): void {
    let updatedItem: JsFormField | undefined;
    this.updateItems((items) => {
      const item = items[idx];
      if (!item) return;
      item.value = val;
      item.invalid = false;
      item.error = "";
      this.applyActionsInPlace(items, item);
      updatedItem = item;
    });
    if (updatedItem) {
      this.fieldChange.emit({
        index: idx,
        name: updatedItem.name,
        value: val,
        item: updatedItem,
      });
    }
  }

  protected onFieldChange(idx: number): void {
    this.updateItems((items) => {
      const item = items[idx];
      if (!item) return;
      item.invalid = false;
      item.error = "";
      this.applyActionsInPlace(items, item);
    });
  }

  validateStep(stepIndex = this.currentStep()): boolean {
    const nextErrors: FormErrorEntry[] = [];
    const indices = this.stepBuckets()[stepIndex] || [];

    this.updateItems((items) => {
      const recordError = (idx: number, item: JsFormField, message: string) => {
        item.invalid = true;
        item.error = message;
        nextErrors.push({
          fieldId: this.fieldDomId(idx),
          name: item.name || `Field ${idx + 1}`,
          label: item.label || item.name || `Field ${idx + 1}`,
          error: message,
        });
      };

      for (const idx of indices) {
        const item = items[idx];
        if (!item || item.header || item.type === "alert" || item.hide || item.disabled) {
          continue;
        }

        item.invalid = false;
        item.error = "";

        const raw = item.value;
        const val = typeof raw === "string" ? raw.trim() : raw;
        const isEmpty =
          val === undefined ||
          val === null ||
          val === "" ||
          (Array.isArray(val) && val.length === 0) ||
          (item.type === "checkbox" &&
            !Array.isArray(val) &&
            val === false &&
            !item.optional);

        if (isEmpty) {
          if (!item.optional) {
            recordError(idx, item, "Required");
          }
          continue;
        }

        if (
          item.type === "email" &&
          typeof val === "string" &&
          !EMAIL_RE.test(val)
        ) {
          recordError(idx, item, "Enter a valid email address");
          continue;
        }

        if (Array.isArray(item.validation)) {
          for (const rule of item.validation) {
            if (rule.min !== undefined) {
              if (typeof val === "number" && val < rule.min) {
                recordError(idx, item, rule.message || `Minimum value is ${rule.min}`);
                break;
              }
              if (typeof val === "string" && val.length < rule.min) {
                recordError(idx, item, rule.message || `At least ${rule.min} characters required`);
                break;
              }
            }
            if (rule.max !== undefined) {
              if (typeof val === "number" && val > rule.max) {
                recordError(idx, item, rule.message || `Maximum value is ${rule.max}`);
                break;
              }
              if (typeof val === "string" && val.length > rule.max) {
                recordError(idx, item, rule.message || `At most ${rule.max} characters allowed`);
                break;
              }
            }
            const pat = rule.pat ?? rule.pattern;
            if (pat !== undefined && typeof val === "string") {
              try {
                if (!new RegExp(pat).test(val)) {
                  recordError(idx, item, rule.message || "Invalid format");
                  break;
                }
              } catch {
                // Ignore malformed regex patterns in consumer schemas
              }
            }
          }
        }

        if (!item.invalid && typeof item.validator === "function") {
          const msg = item.validator(val, item);
          if (typeof msg === "string" && msg.length > 0) {
            recordError(idx, item, msg);
          }
        }
      }
    });

    this.errors.set(nextErrors);

    if (nextErrors.length) {
      this.pendingErrorFocus.set(true);
    }

    return nextErrors.length === 0;
  }

  private announceStep(stepIndex: number): void {
    const step = this.normalizedSteps()[stepIndex];
    const label = step?.label ? `: ${step.label}` : "";
    this.stepAnnouncement.set(`Step ${stepIndex + 1} of ${this.totalSteps()}${label}`);
    this.pendingStepFocus.set(true);
  }

  next(): void {
    if (!this.novalidate() && !this.validateStep(this.currentStep())) return;
    if (this.currentStep() < this.totalSteps() - 1) {
      const nextStep = this.currentStep() + 1;
      this.currentStep.set(nextStep);
      this.errors.set([]);
      this.announceStep(nextStep);
      this.stepChange.emit(nextStep);
    }
  }

  back(): void {
    if (this.currentStep() > 0) {
      const prevStep = this.currentStep() - 1;
      this.currentStep.set(prevStep);
      this.errors.set([]);
      this.announceStep(prevStep);
      this.stepChange.emit(prevStep);
    }
  }

  reset(): void {
    this.errors.set([]);
    this.updateItems((items) => {
      items.forEach((item, idx) => {
        if (item.header || item.type === "alert") return;
        item.invalid = false;
        item.error = "";
        const def = this.defaultValues[idx];
        item.value = Array.isArray(def) ? [...def] : (def ?? "");
      });
      items.forEach((item) => {
        if (item.actions) {
          this.applyActionsInPlace(items, item);
        }
      });
    });
    this.currentStep.set(0);
    this.internalSubmitting.set(false);
    this.formReset.emit();
  }

  protected handleSubmit(event: Event): void {
    event.preventDefault();
    if (this.isSubmitting()) {
      return;
    }
    if (!this.novalidate() && !this.validateStep(this.currentStep())) {
      return;
    }
    this.internalSubmitting.set(true);
    const payload: JsFormSubmitEntry[] = this.items()
      .filter((item) => !item.header && item.type !== "alert")
      .map((item) => ({
        name: item.name,
        value: item.value,
      }));
    this.formSubmit.emit(payload);
    if (this.resetOnSubmit()) {
      this.reset();
    } else {
      this.internalSubmitting.set(false);
    }
  }
}
