import { NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  contentChildren,
  input,
  model,
  output,
  signal,
  viewChildren,
} from "@angular/core";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type {
  JsCompactSize,
  JsParseMarkdown,
  JsTabChangeEvent,
  JsTabItem,
  JsTabsAlign,
  JsTheme,
} from "../../types";
import { createUid } from "../../utils/uid";
import { JsIcon } from "../icon/icon.component";
import { JsMarkdown } from "../markdown/markdown.component";

@Component({
  selector: "js-tabs",
  standalone: true,
  imports: [JsIcon, JsMarkdown, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="'js-tabs js-tabs--' + size() + ' js-tabs--' + theme()">
      <div
        [class]="'js-tabs__list js-tabs__list--' + align()"
        role="tablist"
        [attr.aria-label]="ariaLabel()"
        (keydown)="onKeydown($event)"
      >
        @for (item of items(); track itemKey(item, $index); let i = $index) {
          <button
            #tabBtn
            type="button"
            role="tab"
            [id]="tabId(i)"
            [attr.aria-selected]="isSelected(i) ? 'true' : 'false'"
            [attr.aria-controls]="panelId(i)"
            [attr.tabindex]="isSelected(i) ? 0 : -1"
            [disabled]="!!item.disabled"
            class="js-tabs__tab"
            [class.js-tabs__tab--active]="isSelected(i)"
            (click)="selectTab(item, i)"
          >
            @if (slotMap()['tab-icon']; as iconTpl) {
              <ng-container
                [ngTemplateOutlet]="iconTpl"
                [ngTemplateOutletContext]="{ $implicit: item, item: item, index: i }"
              />
            } @else if (item.icon) {
              <js-icon [name]="item.icon" />
            }

            <span class="js-tabs__label">
              @if (slotMap()['tab-label']; as labelTpl) {
                <ng-container
                  [ngTemplateOutlet]="labelTpl"
                  [ngTemplateOutletContext]="{ $implicit: item, item: item, index: i }"
                />
              } @else {
                <js-markdown [parse]="parseMarkdown()" [val]="item.label" />
              }
            </span>

            @if (item.badge != null && item.badge !== '') {
              <span class="js-tabs__badge">{{ item.badge }}</span>
            }
          </button>
        }
      </div>

      <div class="js-tabs__panels">
        @for (item of items(); track itemKey(item, $index); let i = $index) {
          <section
            role="tabpanel"
            [id]="panelId(i)"
            [attr.aria-labelledby]="tabId(i)"
            [attr.tabindex]="isSelected(i) ? 0 : -1"
            [hidden]="!isSelected(i)"
            class="js-tabs__panel"
          >
            @if (item.id != null && slotMap()['tab-' + item.id]; as byIdTpl) {
              <ng-container
                [ngTemplateOutlet]="byIdTpl"
                [ngTemplateOutletContext]="{ $implicit: item, item: item, index: i }"
              />
            } @else if (slotMap()['tab' + i]; as byIdxTpl) {
              <ng-container
                [ngTemplateOutlet]="byIdxTpl"
                [ngTemplateOutletContext]="{ $implicit: item, item: item, index: i }"
              />
            } @else if (slotMap()['panel']; as panelTpl) {
              <ng-container
                [ngTemplateOutlet]="panelTpl"
                [ngTemplateOutletContext]="{ $implicit: item, item: item, index: i }"
              />
            } @else {
              {{ item.content }}
            }
          </section>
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

    .js-tabs {
      font-family: var(--js-font-family);
      color: var(--js-color-text);
      min-width: 0;
    }

    .js-tabs__list {
      display: flex;
      align-items: stretch;
      gap: var(--js-space-1);
      overflow-x: auto;
      scrollbar-width: thin;
      background-color: var(--js-color-surface-alt);
      border-bottom: 1px solid var(--js-color-border);
      border-radius: var(--js-radius-md) var(--js-radius-md) 0 0;
      padding: var(--js-space-1) var(--js-space-1) 0;
    }

    .js-tabs__list--start {
      justify-content: flex-start;
    }

    .js-tabs__list--center {
      justify-content: safe center;
    }

    @media (max-width: 480px) {
      .js-tabs__list--center {
        justify-content: flex-start;
      }
    }

    .js-tabs__list--stretch .js-tabs__tab {
      flex: 1 1 auto;
    }

    .js-tabs__tab {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--js-space-2);
      min-height: var(--js-touch-min);
      padding: var(--js-space-2) var(--js-space-4);
      border: 0;
      border-radius: var(--js-radius-sm) var(--js-radius-sm) 0 0;
      background: transparent;
      color: var(--js-color-text-muted);
      font-family: inherit;
      font-size: var(--js-font-size-md);
      font-weight: 600;
      white-space: nowrap;
      cursor: pointer;
      transition: background-color var(--js-transition-fast),
        color var(--js-transition-fast);
    }

    .js-tabs__tab:hover:not(:disabled):not(.js-tabs__tab--active) {
      background-color: var(--js-color-surface-hover);
      color: var(--js-color-text);
    }

    .js-tabs__tab:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: -2px;
    }

    .js-tabs__tab--active {
      color: var(--js-color-primary);
      background-color: var(--js-color-surface);
    }

    .js-tabs__tab--active::after {
      content: "";
      position: absolute;
      inset-inline: 0;
      bottom: 0;
      height: 3px;
      background-color: var(--js-color-primary);
      border-radius: 3px 3px 0 0;
    }

    .js-tabs__tab:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .js-tabs__badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 1.25em;
      padding: 0.05em 0.4em;
      border-radius: var(--js-radius-pill);
      font-size: 0.75em;
      font-weight: 700;
      background-color: var(--js-color-primary-soft);
      color: var(--js-color-primary-hover);
    }

    .js-tabs__panel {
      padding: var(--js-space-4);
      background-color: var(--js-color-surface);
      border: 1px solid var(--js-color-border);
      border-top: 0;
      border-radius: 0 0 var(--js-radius-md) var(--js-radius-md);
    }

    .js-tabs__panel[hidden] {
      display: none;
    }

    .js-tabs__panel:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: -2px;
    }

    /* Sizes */
    .js-tabs--sm .js-tabs__tab {
      font-size: var(--js-font-size-sm);
      padding: var(--js-space-1) var(--js-space-3);
    }

    .js-tabs--lg .js-tabs__tab {
      font-size: var(--js-font-size-lg);
      padding: var(--js-space-3) var(--js-space-5);
    }

    /* Dark theme */
    .js-tabs--dark {
      color: var(--js-color-text-inverse);
    }

    .js-tabs--dark .js-tabs__list {
      background-color: var(--js-color-surface-dark);
      border-bottom-color: var(--js-color-divider-dark);
    }

    .js-tabs--dark .js-tabs__tab {
      color: var(--js-color-text-inverse-muted);
    }

    .js-tabs--dark .js-tabs__tab:hover:not(:disabled):not(.js-tabs__tab--active) {
      background-color: var(--js-color-surface-dark-hover);
      color: var(--js-color-text-inverse);
    }

    .js-tabs--dark .js-tabs__tab--active {
      background-color: var(--js-color-surface-dark-hover);
      color: var(--js-color-text-inverse);
    }

    .js-tabs--dark .js-tabs__tab--active::after {
      background-color: var(--js-color-primary-soft);
    }

    .js-tabs--dark .js-tabs__panel {
      background-color: var(--js-color-surface-dark);
      border-color: var(--js-color-divider-dark);
      color: var(--js-color-text-inverse);
    }
  `,
})
export class JsTabs {
  readonly items = input<JsTabItem[]>([]);
  readonly value = model<number | string | null>(null);
  readonly size = input<JsCompactSize>("md");
  readonly theme = input<JsTheme>("light");
  readonly align = input<JsTabsAlign>("stretch");
  readonly parseMarkdown = input<JsParseMarkdown>(false);
  readonly ariaLabel = input<string>("Tabs");

  readonly tabChange = output<JsTabChangeEvent>();

  private readonly uid = createUid("js-tabs");
  private readonly internalValue = signal<number | string | null>(null);
  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>("tabBtn");
  private readonly slots = contentChildren(JsSlotDirective);

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));

  protected readonly activeIndex = computed(() => {
    const list = this.items();
    const val =
      this.value() !== null && this.value() !== undefined
        ? this.value()
        : this.internalValue();

    if (typeof val === "number" && list[val] && !list[val].disabled) {
      return val;
    }
    if (typeof val === "string") {
      const byId = list.findIndex((item) => item.id === val && !item.disabled);
      if (byId !== -1) return byId;
    }

    const preselected = list.findIndex((item) => item.selected && !item.disabled);
    if (preselected !== -1) return preselected;

    const firstEnabled = list.findIndex((item) => !item.disabled);
    return firstEnabled !== -1 ? firstEnabled : 0;
  });

  protected itemKey(item: JsTabItem, index: number): string | number {
    return item.id != null ? item.id : index;
  }

  protected tabId(index: number): string {
    return `${this.uid}-tab-${index}`;
  }

  protected panelId(index: number): string {
    return `${this.uid}-panel-${index}`;
  }

  protected isSelected(index: number): boolean {
    return index === this.activeIndex();
  }

  protected selectTab(item: JsTabItem, index: number): void {
    if (!item || item.disabled) return;
    const nextValue: number | string =
      typeof this.value() === "string" && item.id != null ? item.id : index;
    this.internalValue.set(nextValue);
    this.value.set(nextValue);
    this.tabChange.emit({ item, index, value: nextValue });
  }

  private findNextEnabledIndex(startIndex: number, direction: number): number {
    const list = this.items();
    const len = list.length;
    if (len === 0) return -1;
    for (let step = 1; step <= len; step += 1) {
      const idx = (startIndex + direction * step + len) % len;
      if (!list[idx]?.disabled) return idx;
    }
    return startIndex;
  }

  protected onKeydown(event: KeyboardEvent): void {
    const list = this.items();
    if (!list.length) return;
    let targetIndex: number | null = null;

    if (event.key === "ArrowRight") {
      targetIndex = this.findNextEnabledIndex(this.activeIndex(), 1);
    } else if (event.key === "ArrowLeft") {
      targetIndex = this.findNextEnabledIndex(this.activeIndex(), -1);
    } else if (event.key === "Home") {
      targetIndex = list.findIndex((item) => !item.disabled);
    } else if (event.key === "End") {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (!list[i]?.disabled) {
          targetIndex = i;
          break;
        }
      }
    }

    if (targetIndex !== null && targetIndex >= 0) {
      event.preventDefault();
      this.selectTab(list[targetIndex], targetIndex);
      queueMicrotask(() => {
        const btn = this.tabButtons()[targetIndex!]?.nativeElement;
        if (btn && typeof btn.focus === "function") {
          btn.focus();
        }
      });
    }
  }
}
