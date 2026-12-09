import { NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  contentChildren,
  effect,
  input,
  model,
  output,
  signal,
  viewChildren,
} from "@angular/core";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type {
  JsAccordionChangeEvent,
  JsAccordionItem,
  JsAccordionStateEvent,
  JsAccordionToggleEvent,
  JsAccordionVariant,
  JsChevronPosition,
  JsCompactSize,
  JsHeadingLevel,
  JsParseMarkdown,
  JsTheme,
} from "../../types";
import { createUid } from "../../utils/uid";
import { JsIcon } from "../icon/icon.component";
import { JsMarkdown } from "../markdown/markdown.component";

export type JsAccordionValue =
  | string
  | number
  | Array<string | number>
  | null
  | undefined;

@Component({
  selector: "js-accordion",
  standalone: true,
  imports: [JsIcon, JsMarkdown, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="
        'js-accordion js-accordion--' +
        variant() +
        ' js-accordion--' +
        size() +
        ' js-accordion--' +
        theme() +
        ' js-accordion--chevron-' +
        chevronPosition()
      "
      [attr.aria-label]="ariaLabel() || null"
    >
      @for (item of items(); track itemKey(item, $index); let i = $index) {
        <div
          class="js-accordion__item"
          [class.js-accordion__item--open]="isItemOpen(item, i)"
          [class.js-accordion__item--disabled]="!!item.disabled"
        >
          <ng-template #triggerBtnTpl>
            <button
              #triggerBtn
              type="button"
              [id]="triggerId(i)"
              [attr.aria-expanded]="isItemOpen(item, i) ? 'true' : 'false'"
              [attr.aria-controls]="panelId(i)"
              [disabled]="!!item.disabled"
              class="js-accordion__trigger"
              [class.js-accordion__trigger--open]="isItemOpen(item, i)"
              (click)="toggleItem(item, i)"
              (keydown)="onKeydown($event, i)"
            >
              @if (chevronPosition() === 'left') {
                <span
                  class="js-accordion__chevron"
                  [class.js-accordion__chevron--open]="isItemOpen(item, i)"
                  aria-hidden="true"
                >
                  @if (slotMap()['chevron']; as chevronTpl) {
                    <ng-container
                      [ngTemplateOutlet]="chevronTpl"
                      [ngTemplateOutletContext]="{
                        $implicit: item,
                        item: item,
                        index: i,
                        open: isItemOpen(item, i)
                      }"
                    />
                  } @else {
                    <js-icon name="chevron-down" />
                  }
                </span>
              }

              @if (slotMap()['item-icon'] || item.icon) {
                <span class="js-accordion__icon">
                  @if (slotMap()['item-icon']; as iconTpl) {
                    <ng-container
                      [ngTemplateOutlet]="iconTpl"
                      [ngTemplateOutletContext]="{
                        $implicit: item,
                        item: item,
                        index: i,
                        open: isItemOpen(item, i)
                      }"
                    />
                  } @else if (item.icon) {
                    <js-icon [name]="item.icon" />
                  }
                </span>
              }

              <span class="js-accordion__label-group">
                <span class="js-accordion__label">
                  @if (slotMap()['item-label']; as labelTpl) {
                    <ng-container
                      [ngTemplateOutlet]="labelTpl"
                      [ngTemplateOutletContext]="{
                        $implicit: item,
                        item: item,
                        index: i,
                        open: isItemOpen(item, i)
                      }"
                    />
                  } @else {
                    <js-markdown [parse]="parseMarkdown()" [val]="item.label" />
                  }
                </span>
                @if (item.subLabel) {
                  <span class="js-accordion__sub-label">
                    <js-markdown [parse]="parseMarkdown()" [val]="item.subLabel" />
                  </span>
                }
              </span>

              @if (item.badge != null && item.badge !== '') {
                <span class="js-accordion__badge">{{ item.badge }}</span>
              }

              @if (chevronPosition() !== 'left') {
                <span
                  class="js-accordion__chevron"
                  [class.js-accordion__chevron--open]="isItemOpen(item, i)"
                  aria-hidden="true"
                >
                  @if (slotMap()['chevron']; as chevronTpl) {
                    <ng-container
                      [ngTemplateOutlet]="chevronTpl"
                      [ngTemplateOutletContext]="{
                        $implicit: item,
                        item: item,
                        index: i,
                        open: isItemOpen(item, i)
                      }"
                    />
                  } @else {
                    <js-icon name="chevron-down" />
                  }
                </span>
              }
            </button>
          </ng-template>

          @switch (headingLevel()) {
            @case (1) {
              <h1 class="js-accordion__heading"><ng-container [ngTemplateOutlet]="triggerBtnTpl" /></h1>
            }
            @case (2) {
              <h2 class="js-accordion__heading"><ng-container [ngTemplateOutlet]="triggerBtnTpl" /></h2>
            }
            @case (4) {
              <h4 class="js-accordion__heading"><ng-container [ngTemplateOutlet]="triggerBtnTpl" /></h4>
            }
            @case (5) {
              <h5 class="js-accordion__heading"><ng-container [ngTemplateOutlet]="triggerBtnTpl" /></h5>
            }
            @case (6) {
              <h6 class="js-accordion__heading"><ng-container [ngTemplateOutlet]="triggerBtnTpl" /></h6>
            }
            @default {
              <h3 class="js-accordion__heading"><ng-container [ngTemplateOutlet]="triggerBtnTpl" /></h3>
            }
          }

          <div
            role="region"
            [id]="panelId(i)"
            [attr.aria-labelledby]="triggerId(i)"
            [hidden]="!isItemOpen(item, i)"
            class="js-accordion__panel"
          >
            <div class="js-accordion__body">
              @if (item.id != null && slotMap()['item-' + item.id]; as byIdTpl) {
                <ng-container
                  [ngTemplateOutlet]="byIdTpl"
                  [ngTemplateOutletContext]="panelContext(item, i)"
                />
              } @else if (slotMap()['item' + i]; as byIdxTpl) {
                <ng-container
                  [ngTemplateOutlet]="byIdxTpl"
                  [ngTemplateOutletContext]="panelContext(item, i)"
                />
              } @else if (slotMap()['panel']; as panelTpl) {
                <ng-container
                  [ngTemplateOutlet]="panelTpl"
                  [ngTemplateOutletContext]="panelContext(item, i)"
                />
              } @else if (item.content != null && item.content !== '') {
                <js-markdown
                  [parse]="parseMarkdown()"
                  [val]="'' + item.content"
                />
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }

    .js-accordion {
      display: flex;
      flex-direction: column;
      width: 100%;
      min-width: 0;
      font-family: var(--js-font-family);
      line-height: var(--js-line-height);
      color: var(--js-color-text);
      text-align: left;
    }

    /* Variants */
    .js-accordion--bordered {
      background-color: var(--js-color-surface);
      border: 1px solid var(--js-color-border);
      border-radius: var(--js-radius-md);
      overflow: hidden;
    }

    .js-accordion--bordered .js-accordion__item + .js-accordion__item {
      border-top: 1px solid var(--js-color-divider);
    }

    .js-accordion--separated {
      gap: var(--js-space-2);
    }

    .js-accordion--separated .js-accordion__item {
      background-color: var(--js-color-surface);
      border: 1px solid var(--js-color-border);
      border-radius: var(--js-radius-md);
      overflow: hidden;
    }

    .js-accordion--flush .js-accordion__item {
      border-bottom: 1px solid var(--js-color-divider);
    }

    .js-accordion--flush .js-accordion__item:first-child {
      border-top: 1px solid var(--js-color-divider);
    }

    .js-accordion__item {
      min-width: 0;
    }

    .js-accordion__heading {
      margin: 0;
      font-size: inherit;
      font-weight: inherit;
      line-height: inherit;
    }

    .js-accordion__trigger {
      display: flex;
      align-items: center;
      gap: var(--js-space-3);
      width: 100%;
      min-width: 0;
      min-height: var(--js-touch-min);
      padding: var(--js-space-3) var(--js-space-4);
      border: 0;
      background-color: var(--js-color-surface-alt);
      color: var(--js-color-text);
      font-family: inherit;
      font-size: var(--js-font-size-md);
      font-weight: 600;
      line-height: 1.35;
      text-align: left;
      cursor: pointer;
      transition: background-color var(--js-transition-fast),
        color var(--js-transition-fast);
    }

    .js-accordion--flush .js-accordion__trigger {
      background-color: transparent;
      padding-inline: var(--js-space-2);
    }

    .js-accordion__trigger:hover:not(:disabled) {
      background-color: var(--js-color-surface-hover);
    }

    .js-accordion__trigger:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: -2px;
      position: relative;
      z-index: 1;
    }

    .js-accordion__trigger--open {
      background-color: var(--js-color-primary-soft);
      color: var(--js-color-primary-hover);
    }

    .js-accordion--flush .js-accordion__trigger--open {
      background-color: transparent;
      color: var(--js-color-primary);
    }

    .js-accordion__trigger:disabled {
      background-color: var(--js-color-disabled-bg);
      color: var(--js-color-disabled-text);
      opacity: 0.72;
      cursor: not-allowed;
    }

    .js-accordion--flush .js-accordion__trigger:disabled {
      background-color: transparent;
    }

    .js-accordion__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 1.1em;
    }

    .js-accordion__label-group {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
      flex: 1 1 auto;
      min-width: 0;
    }

    .js-accordion__label {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .js-accordion__sub-label {
      font-size: var(--js-font-size-sm);
      font-weight: 400;
      color: var(--js-color-text-muted);
      overflow-wrap: anywhere;
    }

    .js-accordion__trigger--open .js-accordion__sub-label {
      color: inherit;
      opacity: 0.85;
    }

    .js-accordion__badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      min-width: 1.25em;
      padding: 0.05em 0.45em;
      border-radius: var(--js-radius-pill);
      font-size: 0.75em;
      font-weight: 700;
      background-color: var(--js-color-primary-soft);
      color: var(--js-color-primary-hover);
    }

    .js-accordion__trigger--open .js-accordion__badge {
      background-color: var(--js-color-primary);
      color: var(--js-color-primary-text);
    }

    .js-accordion__chevron {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: transform var(--js-transition-fast);
    }

    .js-accordion__chevron--open {
      transform: rotate(180deg);
    }

    .js-accordion__panel {
      background-color: var(--js-color-surface);
      border-top: 1px solid var(--js-color-divider);
    }

    .js-accordion--flush .js-accordion__panel {
      background-color: transparent;
      border-top-color: transparent;
    }

    .js-accordion__panel[hidden] {
      display: none;
    }

    .js-accordion__body {
      padding: var(--js-space-4);
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .js-accordion--flush .js-accordion__body {
      padding: var(--js-space-2) var(--js-space-2) var(--js-space-4);
    }

    /* Sizes */
    .js-accordion--sm .js-accordion__trigger {
      font-size: var(--js-font-size-sm);
      padding: var(--js-space-2) var(--js-space-3);
      gap: var(--js-space-2);
    }

    .js-accordion--sm .js-accordion__body {
      padding: var(--js-space-3);
      font-size: var(--js-font-size-sm);
    }

    .js-accordion--lg .js-accordion__trigger {
      font-size: var(--js-font-size-lg);
      padding: var(--js-space-4) var(--js-space-5);
    }

    .js-accordion--lg .js-accordion__body {
      padding: var(--js-space-5);
    }

    /* Dark theme */
    .js-accordion--dark {
      color: var(--js-color-text-inverse);
    }

    .js-accordion--dark.js-accordion--bordered,
    .js-accordion--dark.js-accordion--separated .js-accordion__item {
      background-color: var(--js-color-surface-dark);
      border-color: var(--js-color-divider-dark);
    }

    .js-accordion--dark.js-accordion--bordered .js-accordion__item + .js-accordion__item,
    .js-accordion--dark.js-accordion--flush .js-accordion__item,
    .js-accordion--dark.js-accordion--flush .js-accordion__item:first-child {
      border-color: var(--js-color-divider-dark);
    }

    .js-accordion--dark .js-accordion__trigger {
      background-color: var(--js-color-surface-dark);
      color: var(--js-color-text-inverse);
    }

    .js-accordion--dark.js-accordion--flush .js-accordion__trigger {
      background-color: transparent;
    }

    .js-accordion--dark .js-accordion__trigger:hover:not(:disabled) {
      background-color: var(--js-color-surface-dark-hover);
    }

    .js-accordion--dark .js-accordion__trigger--open {
      background-color: var(--js-color-surface-dark-hover);
      color: var(--js-color-primary-soft);
    }

    .js-accordion--dark.js-accordion--flush .js-accordion__trigger--open {
      background-color: transparent;
      color: var(--js-color-primary-soft);
    }

    .js-accordion--dark .js-accordion__trigger:disabled {
      background-color: var(--js-color-surface-dark);
      color: var(--js-color-text-inverse-muted);
      opacity: 0.5;
    }

    .js-accordion--dark .js-accordion__sub-label {
      color: var(--js-color-text-inverse-muted);
    }

    .js-accordion--dark .js-accordion__badge {
      background-color: var(--js-color-info-dark-bg);
      color: var(--js-color-info-dark-text);
    }

    .js-accordion--dark .js-accordion__trigger--open .js-accordion__badge {
      background-color: var(--js-color-primary-soft);
      color: var(--js-color-primary-hover);
    }

    .js-accordion--dark .js-accordion__panel {
      background-color: var(--js-color-surface-dark);
      border-top-color: var(--js-color-divider-dark);
      color: var(--js-color-text-inverse);
    }

    .js-accordion--dark.js-accordion--flush .js-accordion__panel {
      background-color: transparent;
      border-top-color: transparent;
    }

    @media (prefers-reduced-motion: reduce) {
      .js-accordion__trigger,
      .js-accordion__chevron {
        transition: none;
      }
    }
  `,
})
export class JsAccordion {
  readonly items = input<JsAccordionItem[]>([]);
  readonly value = model<JsAccordionValue>(undefined);
  readonly multiple = input<boolean>(false);
  readonly collapsible = input<boolean>(true);
  readonly headingLevel = input<JsHeadingLevel>(3);
  readonly variant = input<JsAccordionVariant>("bordered");
  readonly size = input<JsCompactSize>("md");
  readonly theme = input<JsTheme>("light");
  readonly chevronPosition = input<JsChevronPosition>("right");
  readonly parseMarkdown = input<JsParseMarkdown>(false);
  readonly ariaLabel = input<string>("");

  readonly accordionChange = output<JsAccordionChangeEvent>();
  readonly itemToggle = output<JsAccordionToggleEvent>();
  readonly itemOpen = output<JsAccordionStateEvent>();
  readonly itemClose = output<JsAccordionStateEvent>();

  private readonly uid = createUid("js-accordion");
  private readonly internalOpenKeys = signal<Array<string | number>>([]);
  private initializedUncontrolled = false;

  private readonly triggerButtons = viewChildren<ElementRef<HTMLButtonElement>>("triggerBtn");
  private readonly slots = contentChildren(JsSlotDirective);

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));
  protected readonly isControlled = computed(() => this.value() !== undefined);

  protected readonly openKeySet = computed(() => {
    const keys = this.isControlled()
      ? this.normalizeModelValue(this.value())
      : this.internalOpenKeys();

    if (!this.multiple() && keys.length > 1) {
      return new Set<string | number>([keys[0]]);
    }
    return new Set<string | number>(keys);
  });

  constructor() {
    effect(() => {
      const list = this.items();
      if (!this.initializedUncontrolled && list.length > 0) {
        this.initializedUncontrolled = true;
        this.internalOpenKeys.set(this.computeInitialOpenKeys(list));
      }
    });
  }

  protected itemKey(item: JsAccordionItem, index: number): string | number {
    return item && item.id != null ? item.id : index;
  }

  protected triggerId(index: number): string {
    return `${this.uid}-trigger-${index}`;
  }

  protected panelId(index: number): string {
    return `${this.uid}-panel-${index}`;
  }

  protected panelContext(item: JsAccordionItem, index: number): Record<string, unknown> {
    return {
      $implicit: item,
      item,
      index,
      open: this.isItemOpen(item, index),
      toggle: () => this.toggleItem(item, index),
    };
  }

  private computeInitialOpenKeys(list: JsAccordionItem[]): Array<string | number> {
    const openKeys: Array<string | number> = [];
    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      if (item && item.open && !item.disabled) {
        openKeys.push(this.itemKey(item, i));
        if (!this.multiple()) break;
      }
    }
    if (!openKeys.length && !this.collapsible() && !this.multiple()) {
      const firstEnabled = list.findIndex((item) => item && !item.disabled);
      if (firstEnabled !== -1) {
        openKeys.push(this.itemKey(list[firstEnabled], firstEnabled));
      }
    }
    return openKeys;
  }

  private normalizeModelValue(val: JsAccordionValue): Array<string | number> {
    if (val === null || val === undefined || val === "") return [];
    const list = this.items();
    const rawList = Array.isArray(val) ? val : [val];
    const resolved: Array<string | number> = [];

    for (const entry of rawList) {
      const idx = this.resolveItemIndex(entry, list);
      if (idx !== -1 && !list[idx].disabled) {
        const key = this.itemKey(list[idx], idx);
        if (!resolved.includes(key)) {
          resolved.push(key);
        }
      }
    }
    return resolved;
  }

  private resolveItemIndex(entry: string | number, list: JsAccordionItem[]): number {
    if (typeof entry === "number") {
      if (list[entry]) return entry;
      return list.findIndex((item) => item && item.id === entry);
    }
    if (typeof entry === "string") {
      return list.findIndex((item) => item && item.id === entry);
    }
    return -1;
  }

  protected isItemOpen(item: JsAccordionItem, index: number): boolean {
    if (!item || item.disabled) return false;
    return this.openKeySet().has(this.itemKey(item, index));
  }

  protected toggleItem(item: JsAccordionItem, index: number): void {
    if (!item || item.disabled) return;
    const key = this.itemKey(item, index);
    const currentlyOpen = this.isItemOpen(item, index);

    let nextKeys: Array<string | number>;
    if (this.multiple()) {
      const currentList = Array.from(this.openKeySet());
      if (currentlyOpen) {
        if (!this.collapsible() && currentList.length <= 1) return;
        nextKeys = currentList.filter((k) => k !== key);
      } else {
        nextKeys = [...currentList, key];
      }
    } else if (currentlyOpen) {
      if (!this.collapsible()) return;
      nextKeys = [];
    } else {
      nextKeys = [key];
    }

    const nextOpen = !currentlyOpen;
    const nextValue: string | number | Array<string | number> | null = this.multiple()
      ? nextKeys
      : nextKeys.length > 0
        ? nextKeys[0]
        : null;

    if (!this.isControlled()) {
      this.internalOpenKeys.set(nextKeys);
    } else {
      this.value.set(nextValue);
    }

    this.accordionChange.emit({ value: nextValue, openKeys: nextKeys });
    this.itemToggle.emit({ item, index, open: nextOpen, value: nextValue });
    if (nextOpen) {
      this.itemOpen.emit({ item, index, value: nextValue });
    } else {
      this.itemClose.emit({ item, index, value: nextValue });
    }
  }

  private findNextEnabledIndex(startIndex: number, direction: number): number {
    const list = this.items();
    const len = list.length;
    if (len === 0) return -1;
    for (let step = 1; step <= len; step += 1) {
      const idx = (startIndex + direction * step + len) % len;
      if (list[idx] && !list[idx].disabled) return idx;
    }
    return startIndex;
  }

  protected onKeydown(event: KeyboardEvent, currentIndex: number): void {
    const list = this.items();
    if (!list.length) return;
    let targetIndex: number | null = null;

    if (event.key === "ArrowDown") {
      targetIndex = this.findNextEnabledIndex(currentIndex, 1);
    } else if (event.key === "ArrowUp") {
      targetIndex = this.findNextEnabledIndex(currentIndex, -1);
    } else if (event.key === "Home") {
      targetIndex = list.findIndex((item) => item && !item.disabled);
    } else if (event.key === "End") {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (list[i] && !list[i].disabled) {
          targetIndex = i;
          break;
        }
      }
    }

    if (targetIndex !== null && targetIndex >= 0) {
      event.preventDefault();
      const btn = this.triggerButtons()[targetIndex]?.nativeElement;
      if (btn && typeof btn.focus === "function") {
        btn.focus();
      }
    }
  }
}
