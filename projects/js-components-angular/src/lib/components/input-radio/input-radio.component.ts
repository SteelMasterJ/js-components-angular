import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  output,
  signal,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import type {
  JsControlSize,
  JsParseMarkdown,
  JsRadioChangeEvent,
  JsRadioOption,
  JsTheme,
} from "../../types";
import { createUid } from "../../utils/uid";
import { JsIcon } from "../icon/icon.component";
import { JsMarkdown } from "../markdown/markdown.component";

@Component({
  selector: "js-input-radio",
  standalone: true,
  imports: [JsIcon, JsMarkdown],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => JsInputRadio),
      multi: true,
    },
  ],
  template: `
    <fieldset
      [id]="fieldId()"
      [disabled]="isDisabled()"
      [attr.aria-invalid]="isInvalid() ? 'true' : null"
      [attr.aria-describedby]="describedBy() || null"
      [class]="
        'js-input-radio js-input-radio--' +
        size() +
        ' js-input-radio--' +
        (isDisabled() ? 'disabled' : theme())
      "
      [class.js-input-radio--invalid]="isInvalid()"
      [class.js-input-radio--dots]="dots()"
    >
      @if (label()) {
        <legend
          class="js-input-radio__legend"
          [class.js-input-radio__legend--wrap]="labelWrap()"
        >
          <js-markdown [parse]="shouldParseLabel()" [val]="label()" />
        </legend>
      }

      <div
        class="js-input-radio__list"
        [class.js-input-radio__list--dots]="dots()"
      >
        @for (radio of items(); track radio.value ?? $index) {
          <label
            class="js-input-radio__option"
            [class.js-input-radio__option--dot]="dots()"
            [class.js-input-radio__option--checked]="value() === radio.value"
            [class.js-input-radio__option--disabled]="isDisabled() || !!radio.disabled"
            [attr.title]="dots() ? radio.label : null"
          >
            <input
              type="radio"
              class="js-input-radio__native"
              [class.js-input-radio__native--dot]="dots()"
              [name]="resolvedName()"
              [value]="radio.value"
              [checked]="value() === radio.value"
              [disabled]="isDisabled() || !!radio.disabled"
              [style.background-color]="dots() && radio.color ? radio.color : null"
              [style.background-image]="dots() && radio.img ? dotImage(radio.img) : null"
              (change)="onSelect(radio.value, $event)"
              (blur)="onBlur()"
            />
            <span [class]="dots() ? 'js-sr-only' : 'js-input-radio__text'">
              {{ radio.label }}
            </span>
          </label>
        }
      </div>

      @if (error()) {
        <p [id]="errorId" class="js-input-radio__error" role="alert">
          <js-icon [name]="errorIcon()" />
          <span>{{ error() }}</span>
        </p>
      } @else if (hint() || tip()) {
        <p [id]="hintId" class="js-input-radio__hint">{{ hint() || tip() }}</p>
      }
    </fieldset>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }

    .js-input-radio {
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

    .js-input-radio__legend {
      padding: 0;
      margin-bottom: var(--js-space-1);
      font-size: var(--js-font-size-sm);
      font-weight: 600;
      color: var(--js-color-text);
    }

    .js-input-radio__list {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--js-space-2) var(--js-space-4);
      padding: var(--js-space-2) var(--js-space-3);
      border: 1px solid var(--js-color-border-strong);
      border-radius: var(--js-radius-sm);
      background-color: var(--js-color-surface);
    }

    .js-input-radio__list--dots {
      justify-content: flex-start;
      gap: var(--js-space-3);
      border-color: transparent;
      background-color: transparent;
      padding: var(--js-space-1) 0;
    }

    .js-input-radio__option {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-height: var(--js-touch-min);
      font-size: var(--js-font-size-sm);
      font-weight: 500;
      cursor: pointer;
    }

    .js-input-radio__option--disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .js-input-radio__native {
      width: 1.1em;
      height: 1.1em;
      margin: 0;
      accent-color: var(--js-color-primary);
      cursor: inherit;
      flex-shrink: 0;
    }

    .js-input-radio__native:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: var(--js-focus-offset);
    }

    /* Swatch / Dot radio style */
    .js-input-radio__native--dot {
      appearance: none;
      width: var(--js-touch-min);
      height: var(--js-touch-min);
      border-radius: 50%;
      border: 2px solid var(--js-color-border-strong);
      background-color: var(--js-color-surface);
      background-size: cover;
      background-position: center;
      transition: transform var(--js-transition-fast),
        box-shadow var(--js-transition-fast);
    }

    .js-input-radio__native--dot:hover:not(:disabled) {
      transform: scale(1.06);
    }

    .js-input-radio__native--dot:checked {
      border-color: var(--js-color-text);
      box-shadow: 0 0 0 2px var(--js-color-surface),
        0 0 0 4px var(--js-color-primary);
    }

    .js-input-radio__error {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      margin: 0;
      font-size: var(--js-font-size-xs);
      font-weight: 600;
      color: var(--js-color-danger);
    }

    .js-input-radio__hint {
      margin: 0;
      font-size: var(--js-font-size-xs);
      color: var(--js-color-text-muted);
    }

    .js-input-radio--invalid .js-input-radio__list {
      border-color: var(--js-color-danger);
    }

    .js-input-radio--disabled .js-input-radio__list {
      background-color: var(--js-color-disabled-bg);
      color: var(--js-color-disabled-text);
    }

    /* Sizes */
    .js-input-radio--sm .js-input-radio__option {
      font-size: var(--js-font-size-xs);
    }

    .js-input-radio--lg .js-input-radio__option {
      font-size: var(--js-font-size-md);
    }

    .js-input-radio--xl .js-input-radio__option {
      font-size: var(--js-font-size-lg);
    }

    /* Dark theme */
    .js-input-radio--dark,
    .js-input-radio--dark .js-input-radio__legend {
      color: var(--js-color-text-inverse);
    }

    .js-input-radio--dark .js-input-radio__list:not(.js-input-radio__list--dots) {
      background-color: var(--js-color-surface-dark);
      border-color: var(--js-color-divider-dark);
      color: var(--js-color-text-inverse);
    }

    .js-input-radio--dark .js-input-radio__hint {
      color: var(--js-color-text-inverse-muted);
    }
  `,
})
export class JsInputRadio implements ControlValueAccessor {
  readonly uid = input<string | number | undefined>(undefined);
  readonly value = model<string | number | boolean>("");
  readonly name = input<string>("");
  readonly dots = input<boolean>(false);
  readonly items = input<JsRadioOption[]>([]);
  readonly id = input<string>("");
  readonly label = input<string>("");
  readonly hint = input<string>("");
  readonly tip = input<string>("");
  readonly invalid = input<boolean>(false);
  readonly error = input<string>("");
  readonly errorIcon = input<string>("alert");
  readonly size = input<JsControlSize>("md");
  readonly disabled = input<boolean>(false);
  readonly labelWrap = input<boolean>(false);
  readonly theme = input<JsTheme>("light");
  readonly parseMarkdown = input<JsParseMarkdown>("");

  readonly radioChange = output<JsRadioChangeEvent>();

  private readonly baseId = createUid("js-radio");
  protected readonly errorId = `${this.baseId}-err`;
  protected readonly hintId = `${this.baseId}-hint`;

  private readonly cvaDisabled = signal(false);
  private onCvaChange: (val: string | number | boolean) => void = () => {};
  private onCvaTouched: () => void = () => {};

  protected readonly fieldId = computed(() => this.id() || this.baseId);
  protected readonly resolvedName = computed(() => this.name() || this.baseId);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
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

  writeValue(val: string | number | boolean | null | undefined): void {
    this.value.set(val ?? "");
  }

  registerOnChange(fn: (val: string | number | boolean) => void): void {
    this.onCvaChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onCvaTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected dotImage(url: string): string {
    return `url("${String(url).replace(/"/g, '\\"')}")`;
  }

  protected onSelect(val: string | number | boolean, event: Event): void {
    this.value.set(val);
    this.onCvaChange(val);
    this.radioChange.emit({ value: val, uid: this.uid(), event });
  }

  protected onBlur(): void {
    this.onCvaTouched();
  }
}
