import { DOCUMENT, NgTemplateOutlet, isPlatformBrowser } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  computed,
  contentChildren,
  effect,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type {
  JsControlSize,
  JsInputChangeEvent,
  JsInputOption,
  JsNavItemData,
  JsNotifyColor,
  JsParseMarkdown,
  JsTheme,
} from "../../types";
import { computeDropdownPlacement } from "../../utils/position";
import { findInObject } from "../../utils/search";
import { createUid } from "../../utils/uid";
import { JsIcon } from "../icon/icon.component";
import { JsMarkdown } from "../markdown/markdown.component";
import { JsNavItemNotify } from "../nav-item/nav-item-notify.component";

@Component({
  selector: "js-input",
  standalone: true,
  imports: [JsIcon, JsMarkdown, JsNavItemNotify, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => JsInput),
      multi: true,
    },
  ],
  template: `
    <div
      #rootRef
      [class]="
        'js-input js-input--' +
        size() +
        ' js-input--' +
        (isDisabled() ? 'disabled' : theme())
      "
      [class.js-input--label-top]="labelTop()"
      [class.js-input--invalid]="isInvalid()"
      [class.js-input--label-placeholder]="labelPlaceholder()"
      [class.js-input--has-value]="hasValue()"
      (keydown)="onRootKeydown($event)"
    >
      @if (label()) {
        <label
          [attr.for]="fieldId()"
          class="js-input__label"
          [class.js-input__label--wrap]="labelWrap()"
          [class.js-input__label--visible]="hasValue()"
        >
          <js-markdown [parse]="shouldParseLabel()" [val]="label()" />
        </label>
      }

      <div class="js-input__field-wrap">
        <div class="js-input__anchor">
          <div
            #controlBoxRef
            class="js-input__box"
            [class.js-input__box--multiline]="type() === 'textarea'"
          >
            <span
              class="js-input__icon js-slot-projected"
              [style.color]="iconColor() || null"
            ><ng-content select="[js-icon]" /></span>
            @if (slotMap()['icon']; as iconTpl) {
              <span class="js-input__icon js-slot-fallback" [style.color]="iconColor() || null">
                <ng-container [ngTemplateOutlet]="iconTpl" />
              </span>
            } @else if (icon()) {
              <span class="js-input__icon js-slot-fallback" [style.color]="iconColor() || null">
                <js-icon [name]="icon()" />
              </span>
            } @else if (img()) {
              <span
                class="js-input__thumb js-slot-fallback"
                [class.js-input__thumb--lg]="imgSize() === 'lg'"
              >
                <img [src]="img()" [alt]="imgAlt() || ''" loading="lazy" />
              </span>
            }

            <ng-content select="[js-prefix]" />

            <div class="js-input__control">
              @if (isSelect()) {
                <div class="js-input__select-wrap">
                  @if (name()) {
                    <input
                      type="hidden"
                      [attr.name]="name()"
                      [value]="value()"
                      [disabled]="isDisabled()"
                    />
                  }
                  <button
                    [id]="fieldId()"
                    #inputRef
                    type="button"
                    class="js-input__native js-input__select-trigger"
                    role="combobox"
                    aria-haspopup="listbox"
                    [attr.aria-expanded]="isDropdownVisible() ? 'true' : 'false'"
                    [attr.aria-controls]="isDropdownVisible() ? listboxId : null"
                    [attr.aria-activedescendant]="activeOptionId() || null"
                    [attr.aria-required]="required() ? 'true' : null"
                    [attr.aria-invalid]="isInvalid() ? 'true' : null"
                    [attr.aria-describedby]="describedBy() || null"
                    [attr.aria-label]="ariaLabel() || null"
                    [attr.data-test-id]="dataTestId() || null"
                    [disabled]="isDisabled()"
                    (click)="onSelectTriggerClick()"
                    (keydown)="onSelectKeydown($event)"
                    (focus)="inputFocus.emit($event)"
                    (blur)="onNativeBlur($event)"
                  >
                    <span
                      class="js-input__select-value"
                      [class.js-input__select-placeholder]="!selectedOption()"
                    >
                      {{
                        selectedOption()
                          ? selectedOption()!.label
                          : selectPlaceholderText() || "\u00A0"
                      }}
                    </span>
                    <js-icon
                      name="caret-down"
                      class="js-input__caret"
                      [class.js-input__caret--open]="dropdownOpen()"
                    />
                  </button>
                </div>
              } @else if (type() === 'textarea') {
                <textarea
                  [id]="fieldId()"
                  #inputRef
                  class="js-input__native js-input__textarea"
                  [value]="value()"
                  [disabled]="isDisabled()"
                  [attr.name]="name() || null"
                  [attr.placeholder]="resolvedPlaceholder() || null"
                  [attr.rows]="rows()"
                  [attr.autocomplete]="autocomplete() || null"
                  [required]="required()"
                  [readOnly]="readonly()"
                  [attr.minlength]="minlength()"
                  [attr.maxlength]="maxlength()"
                  [attr.aria-label]="ariaLabel() || null"
                  [attr.data-test-id]="dataTestId() || null"
                  [attr.aria-invalid]="isInvalid() ? 'true' : null"
                  [attr.aria-describedby]="describedBy() || null"
                  (input)="onNativeInput($event)"
                  (change)="onNativeChange($event)"
                  (focus)="inputFocus.emit($event)"
                  (blur)="onNativeBlur($event)"
                ></textarea>
              } @else {
                <input
                  [id]="fieldId()"
                  #inputRef
                  class="js-input__native"
                  [attr.type]="type()"
                  [attr.step]="type() === 'number' ? step() : null"
                  [value]="value()"
                  [disabled]="isDisabled()"
                  [attr.name]="name() || null"
                  [attr.placeholder]="resolvedPlaceholder() || null"
                  [attr.autofocus]="autoFocus() ? '' : null"
                  [attr.autocomplete]="autocomplete() || null"
                  [required]="required()"
                  [readOnly]="readonly()"
                  [attr.min]="min()"
                  [attr.max]="max()"
                  [attr.minlength]="minlength()"
                  [attr.maxlength]="maxlength()"
                  [attr.pattern]="pattern() || null"
                  [attr.inputmode]="inputmode() || null"
                  [attr.aria-label]="ariaLabel() || null"
                  [attr.data-test-id]="dataTestId() || null"
                  [attr.role]="hasAutocomplete() ? 'combobox' : null"
                  [attr.aria-autocomplete]="hasAutocomplete() ? 'list' : null"
                  [attr.aria-expanded]="hasAutocomplete() ? (isDropdownVisible() ? 'true' : 'false') : null"
                  [attr.aria-controls]="hasAutocomplete() && isDropdownVisible() ? listboxId : null"
                  [attr.aria-activedescendant]="activeOptionId() || null"
                  [attr.aria-invalid]="isInvalid() ? 'true' : null"
                  [attr.aria-describedby]="describedBy() || null"
                  (input)="onNativeInput($event)"
                  (change)="onNativeChange($event)"
                  (focus)="onInputFocus($event)"
                  (blur)="onNativeBlur($event)"
                  (keydown)="onInputKeydown($event)"
                />
              }
            </div>

            <ng-content select="[js-suffix]" />

            @if (hasNotify()) {
              <js-nav-item-notify
                [item]="notifyItem()"
                [notifyColor]="notifyColor()"
                class="js-input__notify"
              />
            }

            <span class="js-input__action js-slot-projected"><ng-content select="[js-action]" /></span>
            @if (slotMap()['action']; as actionTpl) {
              <span class="js-input__action js-slot-fallback">
                <ng-container
                  [ngTemplateOutlet]="actionTpl"
                  [ngTemplateOutletContext]="{ action: resolvedAction() }"
                />
              </span>
            } @else if (resolvedAction()) {
              <span class="js-input__action js-slot-fallback">
                <js-icon [name]="resolvedAction()" />
              </span>
            }
          </div>

          @if (isDropdownVisible()) {
            <div
              [id]="listboxId"
              #dropRef
              role="listbox"
              [attr.aria-label]="label() ? label() + ' options' : 'Options'"
              [class]="
                'js-input__drop js-input__drop--' +
                dropSize() +
                ' js-input__drop--' +
                resolvedDropTheme()
              "
              [class.js-input__drop--right]="dropAlignRight()"
              [class.js-input__drop--above]="dropOpenAbove()"
            >
              @for (item of dropdownItems(); track item.id ?? item.value ?? $index; let idx = $index) {
                <button
                  [id]="optionId(idx)"
                  type="button"
                  role="option"
                  tabindex="-1"
                  [disabled]="!!item.disabled"
                  [attr.aria-disabled]="item.disabled ? 'true' : null"
                  [attr.aria-selected]="(isSelect() ? isOptionSelected(item) : idx === activeOptionIndex()) ? 'true' : 'false'"
                  class="js-input__option"
                  [class.js-input__option--active]="idx === activeOptionIndex()"
                  [class.js-input__option--selected]="isSelect() && isOptionSelected(item)"
                  [class.js-input__option--disabled]="!!item.disabled"
                  (mousedown)="onOptionMousedown($event)"
                  (click)="selectOption(item)"
                  (mouseenter)="onOptionHover(item, idx)"
                >
                  <span class="js-input__option-text">
                    <span class="js-input__option-label">
                      <js-markdown [parse]="shouldParseLabel()" [val]="item.label" />
                    </span>
                    @if (item.subLabel) {
                      <span class="js-input__option-sub">{{ item.subLabel }}</span>
                    }
                  </span>
                  @if (isSelect() && isOptionSelected(item)) {
                    <js-icon name="check" class="js-input__option-check" />
                  }
                </button>
              }
            </div>
          }
        </div>

        @if (error()) {
          <p [id]="errorId" class="js-input__error" role="alert">
            <js-icon [name]="errorIcon()" class="js-input__error-icon" />
            <span>{{ error() }}</span>
          </p>
        } @else if (hint() || tip()) {
          <p [id]="hintId" class="js-input__hint">{{ hint() || tip() }}</p>
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }

    .js-input {
      position: relative;
      display: flex;
      align-items: center;
      gap: var(--js-space-2);
      width: 100%;
      min-width: 0;
      font-family: var(--js-font-family);
      color: var(--js-color-text);
    }

    .js-input--label-top {
      flex-direction: column;
      align-items: stretch;
      gap: var(--js-space-1);
    }

    .js-input__label {
      font-size: var(--js-font-size-sm);
      font-weight: 600;
      color: var(--js-color-text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .js-input__label--wrap {
      white-space: normal;
    }

    .js-input--label-placeholder {
      position: relative;
    }

    .js-input--label-placeholder .js-input__label {
      position: absolute;
      top: 0.25rem;
      inset-inline-start: calc(var(--js-space-3) + 1px);
      max-width: calc(100% - 2 * var(--js-space-3) - 2px);
      z-index: 1;
      font-size: var(--js-font-size-xs);
      line-height: 1.2;
      color: var(--js-color-text-muted);
      opacity: 0;
      pointer-events: none;
      transition: opacity var(--js-transition-fast);
    }

    .js-input--label-placeholder.js-input--has-value .js-input__label--visible {
      opacity: 1;
    }

    .js-input--label-placeholder.js-input--has-value .js-input__box {
      padding-top: 1.2rem;
      padding-bottom: 0.3rem;
    }

    .js-input--label-placeholder.js-input--has-value .js-input__native {
      padding-top: 0;
      padding-bottom: 0;
    }

    .js-input__field-wrap {
      position: relative;
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: var(--js-space-1);
    }

    .js-input__anchor {
      position: relative;
      width: 100%;
      min-width: 0;
    }

    .js-input__box {
      display: flex;
      align-items: center;
      gap: var(--js-space-2);
      width: 100%;
      min-width: 0;
      min-height: var(--js-touch-min);
      box-sizing: border-box;
      padding: 0 var(--js-space-3);
      border: 1px solid var(--js-color-border-strong);
      border-radius: var(--js-radius-sm);
      background-color: var(--js-color-surface);
      color: var(--js-color-text);
      transition: border-color var(--js-transition-fast),
        box-shadow var(--js-transition-fast),
        padding var(--js-transition-fast);
    }

    .js-input__box--multiline {
      align-items: flex-start;
      padding-block: var(--js-space-2);
    }

    .js-input__box:focus-within {
      border-color: var(--js-color-focus);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--js-color-focus) 20%, transparent);
    }

    .js-input__control {
      flex: 1 1 auto;
      min-width: 0;
    }

    .js-input__native {
      display: block;
      width: 100%;
      border: 0;
      outline: none;
      background: transparent;
      color: inherit;
      font-family: inherit;
      font-size: var(--js-font-size-md);
      line-height: 1.4;
      padding: 0.45rem 0;
    }

    .js-input__native::placeholder {
      color: var(--js-color-text-muted);
      opacity: 0.85;
    }

    .js-input__textarea {
      resize: vertical;
      padding: 0.15rem 0;
    }

    .js-input__select-wrap {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      min-width: 0;
    }

    .js-input__select-trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--js-space-2);
      width: 100%;
      min-width: 0;
      text-align: left;
      cursor: pointer;
    }

    .js-input__select-value {
      flex: 1 1 auto;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .js-input__select-placeholder {
      color: var(--js-color-text-muted);
      opacity: 0.85;
    }

    .js-input__caret {
      flex-shrink: 0;
      pointer-events: none;
      color: var(--js-color-text-muted);
      transition: transform var(--js-transition-fast);
    }

    .js-input__caret--open {
      transform: rotate(180deg);
    }

    .js-input__icon,
    .js-input__action {
      display: inline-flex;
      align-items: center;
      flex-shrink: 0;
      color: var(--js-color-text-muted);
    }

    .js-input__thumb {
      width: 2rem;
      height: 2rem;
      border-radius: var(--js-radius-sm);
      overflow: hidden;
      flex-shrink: 0;
    }

    .js-input__thumb--lg {
      width: 2.75rem;
      height: 2.75rem;
    }

    .js-input__thumb > img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    /* Error & Hint */
    .js-input__error {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      margin: 0;
      font-size: var(--js-font-size-xs);
      font-weight: 600;
      color: var(--js-color-danger);
    }

    .js-input__hint {
      margin: 0;
      font-size: var(--js-font-size-xs);
      color: var(--js-color-text-muted);
    }

    .js-input--invalid .js-input__box {
      border-color: var(--js-color-danger);
    }

    .js-input--invalid .js-input__box:focus-within {
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--js-color-danger) 22%, transparent);
    }

    .js-input--invalid .js-input__action {
      color: var(--js-color-danger);
    }

    /* Sizes */
    .js-input--xs .js-input__native {
      font-size: var(--js-font-size-xs);
      padding: 0.25rem 0;
    }

    .js-input--sm .js-input__native {
      font-size: var(--js-font-size-sm);
      padding: 0.35rem 0;
    }

    .js-input--lg .js-input__native {
      font-size: var(--js-font-size-lg);
      padding: 0.55rem 0;
    }

    .js-input--xl .js-input__native {
      font-size: var(--js-font-size-xl);
      padding: 0.65rem 0;
    }

    /* Disabled */
    .js-input--disabled .js-input__box {
      background-color: var(--js-color-disabled-bg);
      color: var(--js-color-disabled-text);
      border-color: var(--js-color-border);
      cursor: not-allowed;
    }

    .js-input--disabled .js-input__native {
      cursor: not-allowed;
    }

    /* Dark theme */
    .js-input--dark {
      color: var(--js-color-text-inverse);
    }

    .js-input--dark .js-input__label {
      color: var(--js-color-text-inverse);
    }

    .js-input--dark .js-input__box {
      background-color: var(--js-color-surface-dark);
      border-color: var(--js-color-divider-dark);
      color: var(--js-color-text-inverse);
    }

    .js-input--dark.js-input--label-placeholder .js-input__label,
    .js-input--dark .js-input__select-placeholder,
    .js-input--dark .js-input__native::placeholder,
    .js-input--dark .js-input__hint,
    .js-input--dark .js-input__icon,
    .js-input--dark .js-input__caret {
      color: var(--js-color-text-inverse-muted);
    }

    /* Dropdown */
    .js-input__drop {
      position: absolute;
      top: calc(100% + 0.35rem);
      left: 0;
      z-index: var(--js-z-dropdown);
      min-width: 100%;
      max-width: calc(100vw - 1.5rem);
      max-height: 16rem;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      padding: var(--js-space-2);
      border-radius: var(--js-radius-md);
      box-shadow: var(--js-shadow-md);
      text-align: left;
      box-sizing: border-box;
    }

    .js-input__drop--above {
      top: auto;
      bottom: calc(100% + 0.35rem);
    }

    .js-input__drop--right {
      left: auto;
      right: 0;
    }

    .js-input__drop--sm {
      width: min(14rem, calc(100vw - 1.5rem));
    }

    .js-input__drop--md {
      width: min(19rem, calc(100vw - 1.5rem));
    }

    .js-input__drop--lg {
      width: min(24rem, calc(100vw - 1.5rem));
    }

    .js-input__drop--light {
      background-color: var(--js-color-surface);
      border: 1px solid var(--js-color-border);
      color: var(--js-color-text);
    }

    .js-input__drop--dark {
      background-color: var(--js-color-surface-dark);
      border: 1px solid var(--js-color-divider-dark);
      color: var(--js-color-text-inverse);
    }

    .js-input__option {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--js-space-2);
      width: 100%;
      min-height: var(--js-touch-min);
      padding: 0.45rem 0.7rem;
      border: 0;
      border-radius: var(--js-radius-md);
      background: transparent;
      color: inherit;
      font-family: inherit;
      font-size: var(--js-font-size-sm);
      text-align: left;
      cursor: pointer;
      transition: background-color var(--js-transition-fast),
        color var(--js-transition-fast);
    }

    .js-input__option-text {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      min-width: 0;
    }

    .js-input__option-check {
      flex-shrink: 0;
      color: var(--js-color-primary);
    }

    .js-input__drop--dark .js-input__option-check {
      color: var(--js-color-text-inverse);
    }

    .js-input__drop--light .js-input__option:hover:not(:disabled),
    .js-input__drop--light .js-input__option--active:not(:disabled) {
      background-color: var(--js-color-primary-soft);
      color: var(--js-color-primary-hover);
    }

    .js-input__drop--light .js-input__option--selected {
      color: var(--js-color-primary-hover);
    }

    .js-input__drop--dark .js-input__option:hover:not(:disabled),
    .js-input__drop--dark .js-input__option--active:not(:disabled) {
      background-color: var(--js-color-surface-dark-hover);
    }

    .js-input__option--disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .js-input__option-label {
      font-weight: 600;
    }

    .js-input__option-sub {
      font-size: var(--js-font-size-xs);
      opacity: 0.8;
    }
  `,
})
export class JsInput implements ControlValueAccessor {
  readonly uid = input<string | number | undefined>(undefined);
  readonly value = model<string | number>("");
  readonly type = input<string>("text");
  readonly step = input<string | number>("1");
  readonly rows = input<number>(3);
  readonly items = input<JsInputOption[]>([]);
  readonly id = input<string>("");
  readonly label = input<string>("");
  readonly labelTop = input<boolean>(true);
  readonly labelPlaceholder = input<boolean>(false);
  readonly placeholder = input<string>("");
  readonly icon = input<string>("");
  readonly iconColor = input<string>("");
  readonly actionIcon = input<string | boolean | undefined>(undefined);
  readonly img = input<string>("");
  readonly imgAlt = input<string>("");
  readonly imgSize = input<"md" | "lg">("md");
  readonly hint = input<string>("");
  readonly tip = input<string>("");
  readonly invalid = input<boolean>(false);
  readonly error = input<string>("");
  readonly errorIcon = input<string>("alert");
  readonly size = input<JsControlSize>("md");
  readonly disabled = input<boolean>(false);
  readonly autoFocus = input<boolean>(false);
  readonly labelWrap = input<boolean>(false);
  readonly theme = input<JsTheme>("light");
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly dropRight = input<boolean>(false);
  readonly dropSize = input<"auto" | "sm" | "md" | "lg">("auto");
  readonly dropTheme = input<"" | JsTheme>("");
  readonly notifyCount = input<number>(0);
  readonly notifyTip = input<string>("");
  readonly notifyLabel = input<string>("");
  readonly notifyIcon = input<string>("");
  readonly notifyUnits = input<string>("item");
  readonly notifyColor = input<JsNotifyColor>("orange");
  readonly searchableProperties = input<string[]>(["label", "subLabel"]);

  // Forwarded native HTML control attributes
  readonly name = input<string>("");
  readonly autocomplete = input<string>("");
  readonly required = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly min = input<string | number | null>(null);
  readonly max = input<string | number | null>(null);
  readonly minlength = input<number | null>(null);
  readonly maxlength = input<number | null>(null);
  readonly pattern = input<string>("");
  readonly inputmode = input<string>("");
  readonly ariaLabel = input<string>("");
  readonly dataTestId = input<string>("");

  readonly inputChange = output<JsInputChangeEvent>();
  readonly optionSelect = output<JsInputOption>();
  readonly inputFocus = output<FocusEvent>();
  readonly inputBlur = output<FocusEvent>();

  private readonly baseId = createUid("js-in");
  protected readonly errorId = `${this.baseId}-err`;
  protected readonly hintId = `${this.baseId}-hint`;
  protected readonly listboxId = `${this.baseId}-list`;

  protected readonly dropdownOpen = signal(false);
  protected readonly activeOptionIndex = signal(-1);
  protected readonly dropOpenAbove = signal(false);
  protected readonly dropAlignRight = signal(false);
  private readonly cvaDisabled = signal(false);

  private readonly rootRef = viewChild<ElementRef<HTMLElement>>("rootRef");
  private readonly controlBoxRef = viewChild<ElementRef<HTMLElement>>("controlBoxRef");
  private readonly inputRef = viewChild<ElementRef<HTMLElement>>("inputRef");
  private readonly dropRef = viewChild<ElementRef<HTMLElement>>("dropRef");
  private readonly slots = contentChildren(JsSlotDirective);

  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private listenersAttached = false;
  private onCvaChange: (val: string | number) => void = () => {};
  private onCvaTouched: () => void = () => {};

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));
  protected readonly fieldId = computed(() => this.id() || this.baseId);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isSelect = computed(() => this.type() === "select");
  protected readonly resolvedDropTheme = computed(() => this.dropTheme() || this.theme());

  protected readonly hasValue = computed(() => {
    const val = this.value();
    return val !== null && val !== undefined && String(val).length > 0;
  });

  protected readonly isInvalid = computed(() => Boolean(this.invalid() || this.error()));

  protected readonly describedBy = computed(() => {
    if (this.error()) return this.errorId;
    if (this.hint() || this.tip()) return this.hintId;
    return "";
  });

  protected readonly resolvedPlaceholder = computed(() => {
    if (this.placeholder()) return this.placeholder();
    if (this.label() && this.labelPlaceholder()) return this.label();
    return "";
  });

  protected readonly selectPlaceholderText = computed(() => {
    if (this.placeholder()) return this.placeholder();
    if (this.labelPlaceholder() && this.label()) return `Choose ${this.label()}...`;
    return "";
  });

  protected readonly shouldParseLabel = computed(() => {
    const pm = this.parseMarkdown();
    if (typeof pm === "boolean") return pm;
    const str = String(pm || "");
    return str === "*" || str.includes("label");
  });

  protected readonly hasAutocomplete = computed(
    () => this.type() === "text" && this.items().length > 0
  );

  protected readonly hasDropdown = computed(
    () => this.isSelect() || this.hasAutocomplete()
  );

  protected readonly filteredItems = computed(() => {
    const q = String(this.value() ?? "").trim();
    if (!q.length) return this.items();
    return this.items().filter((item) =>
      findInObject(item, q, this.searchableProperties())
    );
  });

  protected readonly dropdownItems = computed(() =>
    this.isSelect() ? this.items() : this.filteredItems()
  );

  protected readonly selectedOption = computed(() => {
    if (!this.isSelect()) return null;
    return this.items().find((item) => this.isOptionSelected(item)) || null;
  });

  protected readonly activeOptionId = computed(() => {
    const idx = this.activeOptionIndex();
    if (!this.dropdownOpen() || idx < 0 || idx >= this.dropdownItems().length) {
      return "";
    }
    return this.optionId(idx);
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

  protected readonly resolvedAction = computed(() => {
    if (this.error()) return this.errorIcon();
    const act = this.actionIcon();
    if (act === false) return "";
    if (typeof act === "string") return act;
    if (this.hasAutocomplete()) return "caret-down";
    return "";
  });

  protected readonly isDropdownVisible = computed(
    () =>
      this.hasDropdown() &&
      this.dropdownOpen() &&
      this.dropdownItems().length > 0
  );

  private readonly onDocumentClickBound = (e: MouseEvent) => this.onDocumentClick(e);
  private readonly updatePlacementBound = () => this.updatePlacement();

  constructor() {
    effect(() => {
      const open = this.isDropdownVisible();
      if (open) {
        this.addListeners();
        queueMicrotask(() => this.updatePlacement());
      } else {
        this.removeListeners();
        this.activeOptionIndex.set(-1);
        this.dropOpenAbove.set(false);
      }
    });

    effect(() => {
      const drop = this.dropRef()?.nativeElement;
      const idx = this.activeOptionIndex();
      if (!drop || idx < 0) return;
      const opt = drop.querySelector(`#${this.optionId(idx)}`);
      if (opt && typeof opt.scrollIntoView === "function") {
        opt.scrollIntoView({ block: "nearest" });
      }
    });

    this.destroyRef.onDestroy(() => {
      this.removeListeners();
    });
  }

  // ControlValueAccessor
  writeValue(val: string | number | null | undefined): void {
    this.value.set(val ?? "");
  }

  registerOnChange(fn: (val: string | number) => void): void {
    this.onCvaChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onCvaTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  focus(): void {
    const el = this.inputRef()?.nativeElement;
    if (el && typeof el.focus === "function") {
      el.focus();
    }
  }

  protected optionId(index: number): string {
    return `${this.listboxId}-opt-${index}`;
  }

  private optionValue(item: JsInputOption): string | number {
    return item.value !== undefined ? item.value : item.label;
  }

  protected isOptionSelected(item: JsInputOption): boolean {
    const optVal = this.optionValue(item);
    if (!this.hasValue() && optVal !== "") return false;
    return String(optVal) === String(this.value());
  }

  private findNextEnabledIndex(startIndex: number, step: number): number {
    const list = this.dropdownItems();
    const len = list.length;
    if (!len) return -1;
    for (let i = 0; i < len; i += 1) {
      const next = (startIndex + step * (i + 1) + len * 2) % len;
      if (!list[next]?.disabled) return next;
    }
    return -1;
  }

  private findFirstEnabledIndex(): number {
    return this.dropdownItems().findIndex((item) => !item?.disabled);
  }

  private findLastEnabledIndex(): number {
    const list = this.dropdownItems();
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (!list[i]?.disabled) return i;
    }
    return -1;
  }

  private scrollActiveOptionIntoView(): void {
    queueMicrotask(() => {
      const drop = this.dropRef()?.nativeElement;
      const idx = this.activeOptionIndex();
      if (!drop || idx < 0) return;
      const opt = drop.querySelector(`#${this.optionId(idx)}`);
      if (opt && typeof opt.scrollIntoView === "function") {
        opt.scrollIntoView({ block: "nearest" });
      }
    });
  }

  protected onNativeInput(event: Event): void {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    const val: string | number =
      this.type() === "number" && target.value !== ""
        ? Number(target.value)
        : target.value;
    this.value.set(val);
    this.onCvaChange(val);
    if (this.hasAutocomplete()) {
      this.dropdownOpen.set(true);
      this.activeOptionIndex.set(-1);
    }
  }

  protected onNativeChange(event: Event): void {
    this.inputChange.emit({
      value: this.value(),
      uid: this.uid(),
      event,
    });
  }

  protected onNativeBlur(event: FocusEvent): void {
    this.onCvaTouched();
    this.inputBlur.emit(event);
  }

  private openSelectDropdown(): void {
    if (this.isDisabled() || !this.items().length) return;
    const selectedIdx = this.items().findIndex(
      (item) => !item?.disabled && this.isOptionSelected(item)
    );
    this.dropdownOpen.set(true);
    this.activeOptionIndex.set(
      selectedIdx >= 0 ? selectedIdx : this.findFirstEnabledIndex()
    );
    this.scrollActiveOptionIntoView();
  }

  protected onSelectTriggerClick(): void {
    if (this.isDisabled()) return;
    if (this.dropdownOpen()) {
      this.dropdownOpen.set(false);
    } else {
      this.openSelectDropdown();
    }
  }

  protected onSelectKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) return;
    const list = this.dropdownItems();
    if (!list.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!this.dropdownOpen()) {
        this.openSelectDropdown();
      } else {
        this.activeOptionIndex.set(
          this.findNextEnabledIndex(this.activeOptionIndex(), 1)
        );
        this.scrollActiveOptionIntoView();
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!this.dropdownOpen()) {
        this.openSelectDropdown();
      } else {
        const base = this.activeOptionIndex() < 0 ? 0 : this.activeOptionIndex();
        this.activeOptionIndex.set(this.findNextEnabledIndex(base, -1));
        this.scrollActiveOptionIntoView();
      }
    } else if (event.key === "Home") {
      event.preventDefault();
      if (!this.dropdownOpen()) this.dropdownOpen.set(true);
      this.activeOptionIndex.set(this.findFirstEnabledIndex());
      this.scrollActiveOptionIntoView();
    } else if (event.key === "End") {
      event.preventDefault();
      if (!this.dropdownOpen()) this.dropdownOpen.set(true);
      this.activeOptionIndex.set(this.findLastEnabledIndex());
      this.scrollActiveOptionIntoView();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!this.dropdownOpen()) {
        this.openSelectDropdown();
      } else {
        const active = list[this.activeOptionIndex()];
        if (active && !active.disabled) {
          this.selectOption(active);
        }
      }
    } else if (event.key === "Tab" && this.dropdownOpen()) {
      this.dropdownOpen.set(false);
    } else if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      const ch = event.key.toLowerCase();
      const start = this.activeOptionIndex() >= 0 ? this.activeOptionIndex() : -1;
      for (let i = 1; i <= list.length; i += 1) {
        const idx = (start + i) % list.length;
        const item = list[idx];
        if (
          item &&
          !item.disabled &&
          String(item.label || "")
            .toLowerCase()
            .startsWith(ch)
        ) {
          if (!this.dropdownOpen()) this.dropdownOpen.set(true);
          this.activeOptionIndex.set(idx);
          this.scrollActiveOptionIntoView();
          break;
        }
      }
    }
  }

  protected onInputFocus(event: FocusEvent): void {
    if (this.hasAutocomplete() && !this.isDisabled()) {
      this.dropdownOpen.set(true);
    }
    this.inputFocus.emit(event);
  }

  protected onInputKeydown(event: KeyboardEvent): void {
    if (!this.hasAutocomplete() || this.isDisabled()) return;
    const list = this.dropdownItems();
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!this.dropdownOpen()) {
        this.dropdownOpen.set(true);
        this.activeOptionIndex.set(this.findFirstEnabledIndex());
      } else {
        this.activeOptionIndex.set(
          this.findNextEnabledIndex(this.activeOptionIndex(), 1)
        );
      }
      this.scrollActiveOptionIntoView();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (this.dropdownOpen() && list.length > 0) {
        const base = this.activeOptionIndex() < 0 ? 0 : this.activeOptionIndex();
        this.activeOptionIndex.set(this.findNextEnabledIndex(base, -1));
        this.scrollActiveOptionIntoView();
      }
    } else if (event.key === "Enter" && this.dropdownOpen()) {
      const active = list[this.activeOptionIndex()];
      if (active && !active.disabled) {
        event.preventDefault();
        this.selectOption(active);
      }
    } else if (event.key === "Tab" && this.dropdownOpen()) {
      this.dropdownOpen.set(false);
    }
  }

  protected onRootKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && this.dropdownOpen()) {
      event.stopPropagation();
      this.dropdownOpen.set(false);
      this.focus();
    }
  }

  protected onOptionMousedown(event: MouseEvent): void {
    event.preventDefault();
  }

  protected onOptionHover(item: JsInputOption, idx: number): void {
    if (!item.disabled) {
      this.activeOptionIndex.set(idx);
    }
  }

  protected selectOption(item: JsInputOption): void {
    if (!item || item.disabled) return;
    const nextVal = this.optionValue(item);
    this.value.set(nextVal);
    this.onCvaChange(nextVal);
    this.onCvaTouched();
    this.optionSelect.emit(item);
    this.inputChange.emit({ value: nextVal, uid: this.uid() });
    this.dropdownOpen.set(false);
    this.focus();
  }

  private updatePlacement(): void {
    if (!this.dropdownOpen()) return;
    const { openAbove, alignRight } = computeDropdownPlacement(
      this.controlBoxRef()?.nativeElement,
      this.dropRef()?.nativeElement,
      { preferRight: this.dropRight() }
    );
    this.dropOpenAbove.set(openAbove);
    this.dropAlignRight.set(alignRight);
  }

  private addListeners(): void {
    if (!isPlatformBrowser(this.platformId) || this.listenersAttached) return;
    this.doc.addEventListener("click", this.onDocumentClickBound);
    window.addEventListener("resize", this.updatePlacementBound, { passive: true });
    window.addEventListener("scroll", this.updatePlacementBound, {
      passive: true,
      capture: true,
    });
    this.listenersAttached = true;
  }

  private removeListeners(): void {
    if (!isPlatformBrowser(this.platformId) || !this.listenersAttached) return;
    this.doc.removeEventListener("click", this.onDocumentClickBound);
    window.removeEventListener("resize", this.updatePlacementBound);
    window.removeEventListener("scroll", this.updatePlacementBound, {
      capture: true,
    });
    this.listenersAttached = false;
  }

  private onDocumentClick(event: MouseEvent): void {
    const root = this.rootRef()?.nativeElement;
    if (root && event.target instanceof Node && !root.contains(event.target)) {
      this.dropdownOpen.set(false);
    }
  }
}
