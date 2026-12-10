import { NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  forwardRef,
  input,
  model,
  output,
  signal,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type {
  JsCheckboxChangeEvent,
  JsCheckboxLayout,
  JsCheckboxOption,
  JsControlSize,
  JsNavItemData,
  JsNotifyColor,
  JsParseMarkdown,
  JsTheme,
} from "../../types";
import { createUid } from "../../utils/uid";
import { JsIcon } from "../icon/icon.component";
import { JsMarkdown } from "../markdown/markdown.component";
import { JsNavItemNotify } from "../nav-item/nav-item-notify.component";

@Component({
  selector: "js-input-checkbox",
  standalone: true,
  imports: [JsIcon, JsMarkdown, JsNavItemNotify, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => JsInputCheckbox),
      multi: true,
    },
  ],
  template: `
    @if (isGroup()) {
      <fieldset
        [id]="fieldId()"
        [disabled]="isDisabled()"
        [attr.aria-invalid]="isInvalid() ? 'true' : null"
        [attr.aria-describedby]="describedBy() || null"
        [class]="
          'js-input-checkbox js-input-checkbox--' +
          size() +
          ' js-input-checkbox--' +
          (isDisabled() ? 'disabled' : theme())
        "
        [class.js-input-checkbox--invalid]="isInvalid()"
      >
        @if (label()) {
          <legend
            class="js-input-checkbox__legend"
            [class.js-input-checkbox__legend--wrap]="labelWrap()"
          >
            <js-markdown [parse]="shouldParseLabel()" [val]="displayLabel()" />
          </legend>
        }

        <div class="js-input-checkbox__box">
          <span
            class="js-input-checkbox__icon js-slot-projected"
            [style.color]="iconColor() || null"
          ><ng-content select="[js-icon]" /></span>
          @if (slotMap()['icon']; as iconTpl) {
            <span class="js-input-checkbox__icon js-slot-fallback" [style.color]="iconColor() || null">
              <ng-container [ngTemplateOutlet]="iconTpl" />
            </span>
          } @else if (icon()) {
            <span class="js-input-checkbox__icon js-slot-fallback" [style.color]="iconColor() || null">
              <js-icon [name]="icon()" />
            </span>
          }

          <div
            [class]="
              'js-input-checkbox__layout js-input-checkbox__layout--' + layout()
            "
          >
            @for (cb of items(); track cb.value ?? $index) {
              <label
                class="js-input-checkbox__option"
                [class.js-input-checkbox__option--disabled]="isDisabled() || !!cb.disabled"
              >
                <input
                  type="checkbox"
                  class="js-input-checkbox__native"
                  [value]="cb.value"
                  [checked]="isChecked(cb.value)"
                  [disabled]="isDisabled() || !!cb.disabled"
                  (change)="onGroupToggle(cb.value, $event)"
                  (blur)="onBlur()"
                />
                <span class="js-input-checkbox__text">{{ cb.label }}</span>
              </label>
            }
          </div>

          @if (hasNotify()) {
            <js-nav-item-notify
              [item]="notifyItem()"
              [notifyColor]="notifyColor()"
            />
          }
        </div>

        @if (error()) {
          <p [id]="errorId" class="js-input-checkbox__error" role="alert">
            <js-icon [name]="errorIcon()" />
            <span>{{ error() }}</span>
          </p>
        } @else if (hint() || tip()) {
          <p [id]="hintId" class="js-input-checkbox__hint">{{ hint() || tip() }}</p>
        }
      </fieldset>
    } @else {
      <div
        [class]="
          'js-input-checkbox js-input-checkbox--single js-input-checkbox--' +
          size() +
          ' js-input-checkbox--' +
          (isDisabled() ? 'disabled' : theme())
        "
        [class.js-input-checkbox--invalid]="isInvalid()"
      >
        <label
          [attr.for]="fieldId()"
          class="js-input-checkbox__option"
          [class.js-input-checkbox__option--disabled]="isDisabled()"
        >
          <input
            [id]="fieldId()"
            type="checkbox"
            class="js-input-checkbox__native"
            [checked]="value() === true"
            [disabled]="isDisabled()"
            [attr.aria-invalid]="isInvalid() ? 'true' : null"
            [attr.aria-describedby]="describedBy() || null"
            (change)="onSingleChange($event)"
            (blur)="onBlur()"
          />
          <span class="js-input-checkbox__text">
            <js-markdown [parse]="shouldParseLabel()" [val]="label()" />
          </span>
        </label>

        @if (error()) {
          <p [id]="errorId" class="js-input-checkbox__error" role="alert">
            <js-icon [name]="errorIcon()" />
            <span>{{ error() }}</span>
          </p>
        } @else if (hint() || tip()) {
          <p [id]="hintId" class="js-input-checkbox__hint">{{ hint() || tip() }}</p>
        }
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }

    .js-input-checkbox {
      margin: 0;
      padding: 0;
      border: 0;
      min-width: 0;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: var(--js-space-1);
      font-family: var(--js-font-family);
      color: var(--js-color-text);
    }

    .js-input-checkbox__legend {
      padding: 0;
      margin-bottom: var(--js-space-1);
      font-size: var(--js-font-size-sm);
      font-weight: 600;
      color: var(--js-color-text);
    }

    .js-input-checkbox__box {
      display: flex;
      align-items: flex-start;
      gap: var(--js-space-2);
      padding: var(--js-space-3);
      border: 1px solid var(--js-color-border-strong);
      border-radius: var(--js-radius-sm);
      background-color: var(--js-color-surface);
    }

    .js-input-checkbox__box:focus-within {
      border-color: var(--js-color-focus);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--js-color-focus) 20%, transparent);
    }

    .js-input-checkbox__icon {
      display: inline-flex;
      align-items: center;
      color: var(--js-color-text-muted);
      padding-top: 0.15rem;
    }

    .js-input-checkbox__layout {
      flex: 1 1 auto;
      min-width: 0;
      gap: var(--js-space-2) var(--js-space-4);
    }

    .js-input-checkbox__layout--cols-auto {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 8.5rem), 1fr));
    }

    .js-input-checkbox__layout--cols-1 {
      display: grid;
      grid-template-columns: 1fr;
    }

    .js-input-checkbox__layout--cols-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .js-input-checkbox__layout--cols-3 {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .js-input-checkbox__layout--cols-4 {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    .js-input-checkbox__layout--cols-5 {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
    }

    .js-input-checkbox__layout--rows,
    .js-input-checkbox__layout--spaced,
    .js-input-checkbox__layout--centered {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
    }

    .js-input-checkbox__layout--spaced {
      justify-content: space-between;
    }

    .js-input-checkbox__layout--centered {
      justify-content: center;
    }

    .js-input-checkbox__option {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-height: var(--js-touch-min);
      font-size: var(--js-font-size-sm);
      font-weight: 500;
      cursor: pointer;
    }

    .js-input-checkbox__option--disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .js-input-checkbox__native {
      width: 1.1em;
      height: 1.1em;
      margin: 0;
      accent-color: var(--js-color-primary);
      cursor: inherit;
      flex-shrink: 0;
    }

    .js-input-checkbox__native:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: var(--js-focus-offset);
    }

    .js-input-checkbox__error {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      margin: 0;
      font-size: var(--js-font-size-xs);
      font-weight: 600;
      color: var(--js-color-danger);
    }

    .js-input-checkbox__hint {
      margin: 0;
      font-size: var(--js-font-size-xs);
      color: var(--js-color-text-muted);
    }

    .js-input-checkbox--invalid .js-input-checkbox__box {
      border-color: var(--js-color-danger);
    }

    .js-input-checkbox--disabled .js-input-checkbox__box {
      background-color: var(--js-color-disabled-bg);
      color: var(--js-color-disabled-text);
      border-color: var(--js-color-border);
    }

    /* Sizes */
    .js-input-checkbox--sm .js-input-checkbox__option {
      font-size: var(--js-font-size-xs);
    }

    .js-input-checkbox--lg .js-input-checkbox__option {
      font-size: var(--js-font-size-md);
    }

    .js-input-checkbox--xl .js-input-checkbox__option {
      font-size: var(--js-font-size-lg);
    }

    /* Dark theme */
    .js-input-checkbox--dark,
    .js-input-checkbox--dark .js-input-checkbox__legend {
      color: var(--js-color-text-inverse);
    }

    .js-input-checkbox--dark .js-input-checkbox__box {
      background-color: var(--js-color-surface-dark);
      border-color: var(--js-color-divider-dark);
      color: var(--js-color-text-inverse);
    }

    .js-input-checkbox--dark .js-input-checkbox__hint {
      color: var(--js-color-text-inverse-muted);
    }

    @media (max-width: 520px) {
      .js-input-checkbox__layout--cols-2,
      .js-input-checkbox__layout--cols-3,
      .js-input-checkbox__layout--cols-4,
      .js-input-checkbox__layout--cols-5 {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class JsInputCheckbox implements ControlValueAccessor {
  readonly uid = input<string | number | undefined>(undefined);
  readonly value = model<boolean | Array<string | number>>([]);
  readonly items = input<JsCheckboxOption[]>([]);
  readonly id = input<string>("");
  readonly label = input<string>("");
  readonly icon = input<string>("");
  readonly iconColor = input<string>("");
  readonly hint = input<string>("");
  readonly tip = input<string>("");
  readonly invalid = input<boolean>(false);
  readonly error = input<string>("");
  readonly errorIcon = input<string>("alert");
  readonly size = input<JsControlSize>("md");
  readonly notifyCount = input<number>(0);
  readonly notifyTip = input<string>("");
  readonly notifyLabel = input<string>("");
  readonly notifyIcon = input<string>("");
  readonly notifyUnits = input<string>("item");
  readonly notifyColor = input<JsNotifyColor>("orange");
  readonly disabled = input<boolean>(false);
  readonly labelWrap = input<boolean>(false);
  readonly layout = input<JsCheckboxLayout>("cols-auto");
  readonly theme = input<JsTheme>("light");
  readonly parseMarkdown = input<JsParseMarkdown>("");

  readonly checkboxChange = output<JsCheckboxChangeEvent>();

  private readonly baseId = createUid("js-cb");
  protected readonly errorId = `${this.baseId}-err`;
  protected readonly hintId = `${this.baseId}-hint`;

  private readonly cvaDisabled = signal(false);
  private readonly slots = contentChildren(JsSlotDirective);

  private onCvaChange: (val: boolean | Array<string | number>) => void = () => {};
  private onCvaTouched: () => void = () => {};

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));
  protected readonly fieldId = computed(() => this.id() || this.baseId);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isGroup = computed(() => this.items().length > 0);
  protected readonly selectedArray = computed(() => {
    const val = this.value();
    return Array.isArray(val) ? val : [];
  });

  protected readonly displayLabel = computed(() => {
    const count =
      this.selectedArray().length > 1 ? ` (${this.selectedArray().length})` : "";
    return `${this.label()}${count}`;
  });

  protected readonly isInvalid = computed(() => Boolean(this.invalid() || this.error()));

  protected readonly describedBy = computed(() => {
    if (this.error()) return this.errorId;
    if (this.hint() || this.tip()) return this.hintId;
    return "";
  });

  protected readonly shouldParseLabel = computed(() => {
    const pm = this.parseMarkdown();
    if (typeof pm === "boolean") return pm;
    const str = String(pm || "");
    return str === "*" || str.includes("label");
  });

  protected readonly hasNotify = computed(() =>
    Boolean(this.notifyCount() > 0 || this.notifyLabel() || this.notifyIcon())
  );

  protected readonly notifyItem = computed<JsNavItemData>(() => ({
    notifyCount: this.notifyCount(),
    notifyTip: this.notifyTip(),
    notifyLabel: this.notifyLabel(),
    notifyIcon: this.notifyIcon(),
    notifyUnits: this.notifyUnits(),
    notifyColor: this.notifyColor(),
  }));

  writeValue(val: boolean | Array<string | number> | null | undefined): void {
    if (Array.isArray(val)) {
      this.value.set([...val]);
    } else if (this.isGroup()) {
      this.value.set([]);
    } else {
      this.value.set(Boolean(val));
    }
  }

  registerOnChange(fn: (val: boolean | Array<string | number>) => void): void {
    this.onCvaChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onCvaTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected isChecked(val: string | number): boolean {
    return this.selectedArray().includes(val);
  }

  protected onGroupToggle(val: string | number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const next = [...this.selectedArray()];
    const idx = next.indexOf(val);
    if (checked && idx === -1) {
      next.push(val);
    } else if (!checked && idx !== -1) {
      next.splice(idx, 1);
    }
    this.value.set(next);
    this.onCvaChange(next);
    this.checkboxChange.emit({ value: next, uid: this.uid(), event });
  }

  protected onSingleChange(event: Event): void {
    const checked = Boolean((event.target as HTMLInputElement).checked);
    this.value.set(checked);
    this.onCvaChange(checked);
    this.checkboxChange.emit({ value: checked, uid: this.uid(), event });
  }

  protected onBlur(): void {
    this.onCvaTouched();
  }
}
