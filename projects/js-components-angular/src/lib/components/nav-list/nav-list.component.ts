import { NgComponentOutlet, NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
  output,
} from "@angular/core";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type {
  JsControlSize,
  JsDropSize,
  JsNavItemClickEvent,
  JsNavItemData,
  JsNavSelectEvent,
  JsParseMarkdown,
  JsTheme,
} from "../../types";
import { JsBtnSplit } from "../btn-split/btn-split.component";
import { JsMarkdown } from "../markdown/markdown.component";
import { JsNavItem } from "../nav-item/nav-item.component";

@Component({
  selector: "js-nav-list",
  standalone: true,
  imports: [JsMarkdown, JsNavItem, JsBtnSplit, NgComponentOutlet, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="'js-nav-list js-nav-list--' + theme()">
      <ul
        class="js-nav-list__items"
        [class.js-nav-list__items--scroll]="shouldScroll()"
        [attr.role]="isMenuRole() ? 'menu' : null"
        [attr.aria-label]="ariaLabel() || null"
        (keydown)="onMenuKeydown($event)"
      >
        @for (subItem of normalizedItems(); track subItem.id != null ? subItem.id : $index; let i = $index) {
          <li [attr.role]="itemRole(subItem) ?? null" class="js-nav-list__entry">
            @if (subItem.header) {
              <div
                class="js-nav-list__header"
                [attr.role]="isMenuRole() ? 'presentation' : null"
              >
                <js-markdown
                  [parse]="shouldParseHeader(subItem)"
                  [val]="subItem.label || ''"
                />
              </div>
            } @else if (subItem.divider) {
              <hr class="js-nav-list__divider" />
            } @else if (subItem.component; as comp) {
              <div class="js-nav-list__custom">
                <ng-container
                  *ngComponentOutlet="comp; inputs: subItem.props || {}"
                />
              </div>
            } @else if (subItem.split && subItem.items) {
              <js-btn-split
                [items]="subItem.items"
                [theme]="theme() === 'dark' ? 'light-text' : 'dark-text'"
                [size]="subItem.size || size()"
                [grow]="subItem.grow || 'all'"
                [spaced]="!!subItem.spaced"
                [dropRight]="!!subItem.dropRight"
                [dropSize]="subItem.dropSize || dropSize() || 'auto'"
                [dropTheme]="theme()"
                [parseMarkdown]="subItem.parseMarkdown || parseMarkdown()"
                (itemClick)="onSelect($event)"
              />
            } @else if (slotMap()['item']; as itemTpl) {
              <ng-container
                [ngTemplateOutlet]="itemTpl"
                [ngTemplateOutletContext]="{ $implicit: subItem, item: subItem, index: i }"
              />
            } @else {
              <js-nav-item
                [class.js-nav-list__thumb]="!!subItem.thumb"
                [itemRole]="isMenuRole() ? 'menuitem' : ''"
                [child]="true"
                [block]="true"
                [size]="subItem.size || size()"
                [dropSize]="subItem.dropSize || dropSize() || 'auto'"
                [dropTheme]="theme()"
                [parseMarkdown]="subItem.parseMarkdown || parseMarkdown()"
                [item]="subItem"
                [theme]="subItem.theme || (theme() === 'dark' ? 'light-text' : 'dark-text')"
                (itemClick)="onSelect($event)"
              />
            }
          </li>
        }
      </ul>
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }

    .js-nav-list {
      font-family: var(--js-font-family);
      min-width: 0;
    }

    .js-nav-list__items {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      width: 100%;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .js-nav-list__items--scroll {
      overflow-y: auto;
      overflow-x: hidden;
      max-height: 20rem;
    }

    .js-nav-list__entry {
      position: relative;
    }

    .js-nav-list__header {
      font-size: var(--js-font-size-xs);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 0.4rem 0.65rem 0.2rem;
    }

    .js-nav-list__entry:nth-child(n + 2) > .js-nav-list__header {
      margin-top: 0.35rem;
    }

    .js-nav-list__divider {
      border: 0;
      height: 1px;
      margin: 0.35rem 0;
    }

    .js-nav-list__custom {
      padding: 0.25rem 0.5rem;
    }

    .js-nav-list--light {
      color: var(--js-color-text);
    }

    .js-nav-list--light .js-nav-list__header {
      color: var(--js-color-text-muted);
    }

    .js-nav-list--light .js-nav-list__divider {
      background-color: var(--js-color-divider);
    }

    .js-nav-list--dark {
      color: var(--js-color-text-inverse);
    }

    .js-nav-list--dark .js-nav-list__header {
      color: var(--js-color-text-inverse-muted);
    }

    .js-nav-list--dark .js-nav-list__divider {
      background-color: var(--js-color-divider-dark);
    }
  `,
})
export class JsNavList {
  readonly items = input<JsNavItemData[]>([]);
  readonly size = input<JsControlSize>("md");
  readonly dropSize = input<JsDropSize>("auto");
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly theme = input<JsTheme>("dark");
  readonly menu = input<boolean>(false);
  readonly scrollable = input<boolean>(true);
  readonly ariaLabel = input<string>("");

  readonly itemSelect = output<JsNavSelectEvent>();
  readonly itemClick = output<JsNavItemClickEvent>();

  private readonly slots = contentChildren(JsSlotDirective);
  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));

  protected readonly hasNonMenuWidgets = computed(() =>
    Boolean(
      this.slotMap()["item"] ||
        this.items().some((item) =>
          Boolean((item.split && Array.isArray(item.items)) || item.component)
        )
    )
  );

  protected readonly normalizedItems = computed<JsNavItemData[]>(() =>
    this.items().map((subItem) => this.normalizeItem(subItem))
  );

  protected readonly isMenuRole = computed(() =>
    Boolean(this.menu() && !this.hasNonMenuWidgets())
  );

  protected readonly hasNestedItems = computed(() =>
    this.items().some(
      (item) => Array.isArray(item.items) && item.items.length > 0 && !item.split
    )
  );

  protected readonly shouldScroll = computed(
    () => this.scrollable() && !this.hasNestedItems()
  );

  protected itemRole(subItem: JsNavItemData): string | undefined {
    if (!this.isMenuRole()) return undefined;
    if (subItem.header) return "presentation";
    return "none";
  }

  protected shouldParseHeader(subItem: JsNavItemData): boolean {
    const pm =
      subItem.parseMarkdown !== undefined
        ? subItem.parseMarkdown
        : this.parseMarkdown();
    if (typeof pm === "boolean") return pm;
    return Boolean(String(pm || "").match(/header|\*/));
  }

  protected normalizeItem(subItem: JsNavItemData): JsNavItemData {
    if (
      Array.isArray(subItem.items) &&
      subItem.items.length > 0 &&
      subItem.actionIcon === undefined
    ) {
      return { ...subItem, actionIcon: "caret-right" };
    }
    return subItem;
  }

  protected onMenuKeydown(event: KeyboardEvent): void {
    if (!this.isMenuRole()) return;
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const ul = event.currentTarget as HTMLElement | null;
    if (!ul) return;
    const menuItems = Array.from(
      ul.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([disabled]):not([aria-disabled="true"])'
      )
    );
    if (!menuItems.length) return;

    event.preventDefault();
    const activeEl = ul.ownerDocument?.activeElement as HTMLElement | null;
    const currentIndex = activeEl ? menuItems.indexOf(activeEl) : -1;
    let nextIndex = 0;

    if (event.key === "ArrowDown") {
      nextIndex = currentIndex >= 0 ? (currentIndex + 1) % menuItems.length : 0;
    } else if (event.key === "ArrowUp") {
      nextIndex =
        currentIndex >= 0
          ? (currentIndex - 1 + menuItems.length) % menuItems.length
          : menuItems.length - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = menuItems.length - 1;
    }

    menuItems[nextIndex]?.focus();
  }

  protected onSelect(payload: JsNavItemClickEvent): void {
    this.itemClick.emit(payload);
    this.itemSelect.emit({ item: payload.item, event: payload.event });
  }
}
