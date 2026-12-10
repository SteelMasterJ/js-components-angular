import { NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type {
  JsBtnSplitGrow,
  JsCompactSize,
  JsDropSize,
  JsNavItemClickEvent,
  JsNavItemData,
  JsNavItemTheme,
  JsNavSelectEvent,
  JsPanelNavConfig,
  JsPanelNavLayout,
  JsPanelNavMenuConfigItem,
  JsParseMarkdown,
  JsSize,
  JsTheme,
} from "../../types";
import { JS_PANEL_REFRESH_SCROLL } from "../../utils/panel-scroll.token";
import { findInObject } from "../../utils/search";
import { createUid } from "../../utils/uid";
import { JsBtnSplit } from "../btn-split/btn-split.component";
import { JsIcon } from "../icon/icon.component";
import { JsMarkdown } from "../markdown/markdown.component";
import { JsNavItem } from "../nav-item/nav-item.component";

const DEFAULT_MENU_CONFIG: JsPanelNavMenuConfigItem[] = [
  { button: { icon: "list-ul", tip: "List View" }, layout: "cols-1" },
  {
    button: { icon: "table-cells", tip: "Grid View" },
    layout: "cols-auto",
    style: "thumb",
  },
];

const DEFAULT_SEARCHABLE_PROPERTIES: string[] = [
  "route",
  "link",
  "linkExt",
  "label",
  "subLabel",
  "tip",
  "tags",
  "icon",
  "notifyLabel",
  "notifyTip",
  "notifyIcon",
  "notifyUnits",
];

@Component({
  selector: "js-panel-nav",
  standalone: true,
  imports: [JsIcon, JsMarkdown, JsBtnSplit, JsNavItem, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav
      [class]="
        'js-panel-nav js-panel-nav--' +
        (theme() || 'notheme') +
        (size() ? ' js-panel-nav--' + size() : '')
      "
      [attr.aria-label]="ariaLabel()"
    >
      @if (menu() || showSearch()) {
        <div class="js-panel-nav__toolbar">
          @if (menu()) {
            <js-btn-split
              size="sm"
              ariaLabel="View layout options"
              [items]="menuConfigButtons()"
            />
          }

          @if (showSearch()) {
            <div class="js-panel-nav__search" role="search" [attr.aria-label]="searchLandmarkLabel()">
              @if (searchOpen()) {
                <div class="js-panel-nav__search-box">
                  <js-icon name="search" class="js-panel-nav__search-icon" />
                  <input
                    [id]="searchId"
                    #filterRef
                    type="search"
                    class="js-panel-nav__search-input"
                    [value]="query()"
                    [placeholder]="'Search ' + itemUnits()"
                    [attr.aria-label]="'Search ' + itemUnits()"
                    (input)="onSearchInput($event)"
                  />
                  <output
                    [attr.for]="searchId"
                    aria-live="polite"
                    aria-atomic="true"
                    class="js-panel-nav__search-count"
                    [class.js-sr-only]="trimmedQuery().length === 0"
                    [class.js-panel-nav__search-count--empty]="trimmedQuery().length > 0 && count() === 0"
                  >
                    @if (trimmedQuery().length > 0) {
                      {{ count() }}<span class="js-sr-only"> {{ itemUnits() }} found</span>
                    }
                  </output>
                  <button
                    type="button"
                    class="js-panel-nav__search-clear"
                    [attr.aria-label]="query().length ? 'Clear search query' : 'Close search'"
                    (click)="clearSearch()"
                  >
                    <js-icon name="close" />
                  </button>
                </div>
              } @else {
                <button
                  #searchTriggerRef
                  type="button"
                  class="js-panel-nav__search-trigger"
                  (click)="openSearch()"
                >
                  <js-icon name="search" />
                  <span>Search {{ itemUnits() }}</span>
                </button>
              }
            </div>
          }
        </div>
      }

      <ng-template #entryListTpl let-list>
        @for (item of list; track item.id != null ? item.id : $index) {
          @if (item.header) {
            <div class="js-panel-nav__hdr">
              <js-markdown [parse]="shouldParse('header')" [val]="item.label || ''" />
            </div>
          } @else if (item.divider && supportsDivider()) {
            <hr
              class="js-panel-nav__divider"
              [class.js-panel-nav__divider--vertical]="isVerticalDivider()"
            />
          } @else if (item.split && item.items) {
            <js-btn-split
              [items]="item.items"
              [theme]="item.theme || theme() || 'light'"
              [circle]="!!(item.circle || activeCircle())"
              [thumb]="!!(item.thumb || activeThumb())"
              [size]="item.size || size() || 'md'"
              [grow]="item.splitGrow || splitGrow() || 'none'"
              [dropRight]="item.dropRight !== undefined ? item.dropRight : dropRight()"
              [dropSize]="item.dropSize || dropSize() || 'auto'"
              [dropTheme]="item.dropTheme || dropTheme() || 'dark'"
              [parseMarkdown]="item.parseMarkdown || parseMarkdown()"
              [spaced]="!!item.spaced"
              (itemClick)="onItemClick($event)"
            />
          } @else if (!item.header && !item.divider) {
            <js-nav-item
              [item]="item"
              [block]="isGridLayout()"
              [theme]="item.theme || theme() || 'light'"
              [circle]="!!(item.circle || activeCircle())"
              [thumb]="!!(item.thumb || activeThumb())"
              [size]="item.size || size() || 'md'"
              [dropRight]="item.dropRight !== undefined ? item.dropRight : dropRight()"
              [dropTabs]="!!(item.dropTabs || dropTabs())"
              [dropTabSelected]="item.dropTabSelected ?? 0"
              [dropSize]="item.dropSize || dropSize() || 'auto'"
              [dropTheme]="item.dropTheme || dropTheme() || 'dark'"
              [parseMarkdown]="item.parseMarkdown || parseMarkdown()"
              (itemClick)="onItemClick($event)"
            />
          }
        }
      </ng-template>

      @if (count() > 0) {
        <div class="js-panel-nav__items">
          @if (grouped()) {
            <div class="js-panel-nav__grouped">
              @for (group of groupedEntries(); track group.key) {
                <section
                  class="js-panel-nav__group"
                  [class.js-panel-nav__group--labels-left]="groupLabelsLeft()"
                  [class.js-panel-nav__group--labels-hidden]="groupLabelsHidden()"
                >
                  @if (group.key.length > 0) {
                    <div class="js-panel-nav__group-label">
                      <js-markdown
                        [parse]="shouldParse('group')"
                        [val]="getGroupLabel(group.key, group.items.length)"
                      />
                    </div>
                  }
                  <div [class]="layoutClasses()">
                    <ng-container
                      [ngTemplateOutlet]="entryListTpl"
                      [ngTemplateOutletContext]="{ $implicit: group.items }"
                    />
                  </div>
                </section>
              }
            </div>
          } @else {
            <div [class]="layoutClasses()">
              <ng-container
                [ngTemplateOutlet]="entryListTpl"
                [ngTemplateOutletContext]="{ $implicit: flatFilteredItems() }"
              />
            </div>
          }
        </div>
      } @else if (search() || total() === 0) {
        <p
          [class]="'js-panel-nav__empty js-panel-nav__empty--' + emptySize()"
          role="status"
        >
          @if (slotMap()['empty']; as emptyTpl) {
            <ng-container [ngTemplateOutlet]="emptyTpl" />
          } @else {
            <ng-content select="[js-empty]">No {{ itemUnits() }}</ng-content>
          }
        </p>
      }

      @if (!ignoreItemsLimit() && itemsLimit() && filteredItems().length > itemsLimit()!) {
        <div class="js-panel-nav__limited">
          <js-nav-item
            [item]="loadAllButtonItem()"
            theme="lightblue"
            size="sm"
          />
        </div>
      }
    </nav>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }

    .js-panel-nav {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--js-space-3);
      font-family: var(--js-font-family);
      min-width: 0;
    }

    .js-panel-nav__toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--js-space-2);
    }

    .js-panel-nav__search {
      display: inline-flex;
      align-items: center;
      margin-inline-start: auto;
      max-width: 100%;
    }

    .js-panel-nav__search-trigger {
      display: inline-flex;
      align-items: center;
      gap: var(--js-space-2);
      min-height: var(--js-touch-min);
      padding: 0.35rem 0.7rem;
      border: 1px solid var(--js-color-border);
      border-radius: var(--js-radius-md);
      background-color: var(--js-color-surface);
      color: var(--js-color-text);
      font: inherit;
      font-size: var(--js-font-size-sm);
      font-weight: 600;
      cursor: pointer;
    }

    .js-panel-nav__search-trigger:hover {
      background-color: var(--js-color-surface-hover);
    }

    .js-panel-nav__search-trigger:focus-visible,
    .js-panel-nav__search-clear:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: var(--js-focus-offset);
    }

    .js-panel-nav__search-box {
      display: inline-flex;
      align-items: center;
      gap: var(--js-space-1);
      padding: 0.2rem 0.45rem;
      border: 1px solid var(--js-color-border-strong);
      border-radius: var(--js-radius-md);
      background-color: var(--js-color-surface);
      color: var(--js-color-text);
      max-width: 100%;
    }

    .js-panel-nav__search-box:focus-within {
      outline: var(--js-focus-ring);
      outline-offset: 1px;
    }

    .js-panel-nav__search-icon {
      color: var(--js-color-text-muted);
    }

    .js-panel-nav__search-input {
      width: min(14rem, 55vw);
      min-width: 0;
      border: 0;
      outline: none;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: var(--js-font-size-sm);
      padding: 0.25rem;
    }

    .js-panel-nav__search-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 1.4rem;
      padding: 0.1rem 0.4rem;
      border-radius: var(--js-radius-pill);
      font-size: var(--js-font-size-xs);
      font-weight: 700;
      background-color: var(--js-color-primary-soft);
      color: var(--js-color-primary-hover);
    }

    .js-panel-nav__search-count--empty {
      background-color: var(--js-color-danger-soft);
      color: var(--js-color-danger);
    }

    .js-panel-nav__search-clear {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: var(--js-touch-min);
      min-height: var(--js-touch-min);
      border: 0;
      border-radius: var(--js-radius-sm);
      background: transparent;
      color: var(--js-color-text-muted);
      cursor: pointer;
    }

    .js-panel-nav__search-clear:hover {
      background-color: var(--js-color-surface-hover);
      color: var(--js-color-text);
    }

    /* Groups */
    .js-panel-nav__grouped {
      display: flex;
      flex-direction: column;
      gap: var(--js-space-4);
    }

    .js-panel-nav__group {
      display: flex;
      flex-direction: column;
      gap: var(--js-space-2);
    }

    .js-panel-nav__group--labels-left {
      flex-direction: row;
      align-items: flex-start;
      gap: var(--js-space-4);
    }

    .js-panel-nav__group--labels-left .js-panel-nav__layout {
      flex: 1 1 auto;
    }

    .js-panel-nav__group--labels-hidden .js-panel-nav__group-label {
      display: none;
    }

    .js-panel-nav__group-label {
      font-size: var(--js-font-size-sm);
      font-weight: 700;
      color: var(--js-color-text-muted);
      min-width: 4.5rem;
    }

    .js-panel-nav__hdr {
      grid-column: 1 / -1;
      font-size: var(--js-font-size-xs);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--js-color-text-muted);
      padding-top: var(--js-space-2);
    }

    .js-panel-nav__divider {
      grid-column: 1 / -1;
      border: 0;
      height: 1px;
      width: 100%;
      margin: var(--js-space-1) 0;
      background-color: var(--js-color-divider);
    }

    .js-panel-nav__divider--vertical {
      width: 1px;
      height: auto;
      align-self: stretch;
      margin: 0.25rem var(--js-space-1);
    }

    /* Layouts */
    .js-panel-nav__layout {
      display: grid;
      gap: var(--js-space-3);
      min-width: 0;
    }

    .js-panel-nav__gap--sm,
    .js-panel-nav__layout--compact {
      gap: var(--js-space-2);
    }

    .js-panel-nav__gap--lg {
      gap: var(--js-space-5);
    }

    .js-panel-nav__layout--cols-auto {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 12rem), 1fr));
      align-items: start;
    }

    .js-panel-nav__layout--cols-1 {
      grid-template-columns: 1fr;
    }

    .js-panel-nav__layout--cols-2 {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .js-panel-nav__layout--cols-3 {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .js-panel-nav__layout--cols-4 {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    .js-panel-nav__layout--cols-5 {
      grid-template-columns: repeat(5, minmax(0, 1fr));
    }

    .js-panel-nav__layout--row,
    .js-panel-nav__layout--rows,
    .js-panel-nav__layout--rows-right,
    .js-panel-nav__layout--spaced,
    .js-panel-nav__layout--centered,
    .js-panel-nav__layout--space-first,
    .js-panel-nav__layout--space-last {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
    }

    .js-panel-nav__layout--rows-right {
      justify-content: flex-end;
    }

    .js-panel-nav__layout--spaced {
      justify-content: space-between;
    }

    .js-panel-nav__layout--centered {
      justify-content: center;
    }

    .js-panel-nav__layout--space-first > :first-child {
      margin-inline-end: auto;
    }

    .js-panel-nav__layout--space-last > :last-child {
      margin-inline-start: auto;
    }

    /* Empty & limit */
    .js-panel-nav__empty {
      margin: var(--js-space-5) auto;
      padding: 0.45rem 1rem;
      border-radius: var(--js-radius-pill);
      background-color: var(--js-color-surface-alt);
      color: var(--js-color-text-muted);
      font-size: var(--js-font-size-sm);
      text-align: center;
    }

    .js-panel-nav__empty--sm {
      margin: var(--js-space-2) auto;
    }

    .js-panel-nav__empty--lg {
      margin: var(--js-space-6) auto;
    }

    .js-panel-nav__limited {
      display: flex;
      justify-content: center;
      padding-top: var(--js-space-2);
    }

    @media (max-width: 768px) {
      .js-panel-nav__layout--cols-4,
      .js-panel-nav__layout--cols-5 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .js-panel-nav__layout--cols-3 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 520px) {
      .js-panel-nav__layout--cols-2,
      .js-panel-nav__layout--cols-3,
      .js-panel-nav__layout--cols-4,
      .js-panel-nav__layout--cols-5 {
        grid-template-columns: 1fr;
      }

      .js-panel-nav__group--labels-left {
        flex-direction: column;
        gap: var(--js-space-2);
      }
    }
  `,
})
export class JsPanelNav {
  readonly ariaLabel = input<string>("Navigation");
  readonly menu = input<boolean>(false);
  readonly menuConfig = input<JsPanelNavMenuConfigItem[]>(DEFAULT_MENU_CONFIG);
  readonly grouped = input<boolean>(false);
  readonly search = input<boolean>(false);
  readonly searchMinCount = input<number>(2);
  readonly searchableProperties = input<string[]>(DEFAULT_SEARCHABLE_PROPERTIES);
  readonly columns = input<string>("all");
  readonly itemUnits = input<string>("items");
  protected readonly searchLandmarkLabel = computed(
    () => `Search ${this.itemUnits()} in ${this.ariaLabel()}`
  );
  readonly items = input<JsNavItemData[]>([]);
  readonly itemsLimit = input<number | null>(null);
  readonly loadAllLabel = input<string>("Load All");
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly groupBy = input<string>("group");
  readonly groupLabelsHidden = input<boolean>(false);
  readonly groupLabelsLeft = input<boolean>(false);
  readonly groupLabelShowCount = input<boolean>(false);
  readonly grid = input<boolean>(true);
  readonly layout = input<JsPanelNavLayout>("cols-auto");
  readonly layoutGap = input<JsCompactSize>("md");
  readonly emptySize = input<JsCompactSize>("md");
  readonly layoutRight = input<boolean>(false);
  readonly layoutCompact = input<boolean>(false);
  readonly size = input<JsSize>("md");
  readonly theme = input<JsNavItemTheme | "">("");
  readonly circle = input<boolean>(false);
  readonly thumb = input<boolean>(false);
  readonly splitGrow = input<JsBtnSplitGrow>("none");
  readonly dropRight = input<boolean>(false);
  readonly dropTabs = input<boolean>(false);
  readonly dropSize = input<JsDropSize>("auto");
  readonly dropTheme = input<JsTheme>("dark");

  readonly itemClick = output<JsNavItemClickEvent>();
  readonly itemSelect = output<JsNavSelectEvent>();
  readonly searchChange = output<string>();
  readonly configChange = output<JsPanelNavConfig>();

  protected readonly searchId = createUid("js-nav-q");
  protected readonly query = signal("");
  protected readonly searchOpen = signal(false);
  protected readonly ignoreItemsLimit = signal(false);
  protected readonly activeLayout = signal<JsPanelNavLayout>("cols-auto");
  protected readonly activeCircle = signal(false);
  protected readonly activeThumb = signal(false);
  private readonly activeConfigIndex = signal(-1);

  private readonly filterRef = viewChild<ElementRef<HTMLInputElement>>("filterRef");
  private readonly searchTriggerRef = viewChild<ElementRef<HTMLButtonElement>>("searchTriggerRef");
  private readonly slots = contentChildren(JsSlotDirective);
  private readonly refreshPanelScroll = inject(JS_PANEL_REFRESH_SCROLL, {
    optional: true,
  });

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));
  protected readonly total = computed(() => this.items().length);
  protected readonly trimmedQuery = computed(() => this.query().trim());

  protected readonly showSearch = computed(
    () =>
      this.search() &&
      (this.total() >= this.searchMinCount() || this.trimmedQuery().length > 0)
  );

  protected readonly filteredItems = computed(() => {
    const list = this.items();
    const q = this.trimmedQuery().toLowerCase();
    if (!q.length) return list;
    return list.filter((item) =>
      findInObject(item, q, this.searchableProperties())
    );
  });

  protected readonly flatFilteredItems = computed(() => {
    const list = this.filteredItems();
    const limit = this.itemsLimit();
    if (!this.ignoreItemsLimit() && limit) {
      return list.slice(0, limit);
    }
    return list;
  });

  protected readonly groupedEntries = computed(() => {
    const key = this.groupBy();
    const map = new Map<string, JsNavItemData[]>();
    for (const item of this.flatFilteredItems()) {
      const groupKey = item[key] != null ? String(item[key]) : "";
      const bucket = map.get(groupKey);
      if (bucket) {
        bucket.push(item);
      } else {
        map.set(groupKey, [item]);
      }
    }
    return Array.from(map.entries()).map(([k, items]) => ({ key: k, items }));
  });

  protected readonly count = computed(() => this.flatFilteredItems().length);

  protected readonly menuConfigButtons = computed<JsNavItemData[]>(() =>
    this.menuConfig().map((mC, idx) => ({
      ...mC.button,
      button: "button",
      active: this.activeConfigIndex() === idx,
      config: {
        index: idx,
        layout: mC.layout || "cols-auto",
        style: mC.style || "",
      },
      onClick: (_e, it) => this.changeConfig(it),
    }))
  );

  protected readonly loadAllButtonItem = computed<JsNavItemData>(() => ({
    label: this.loadAllLabel(),
    button: "button",
    onClick: () => this.ignoreItemsLimit.set(true),
  }));

  protected readonly supportsDivider = computed(() =>
    ["cols-1", "row", "rows", "space-first", "space-last"].includes(
      this.activeLayout()
    )
  );

  protected readonly isVerticalDivider = computed(() =>
    ["row", "rows", "space-first", "space-last"].includes(this.activeLayout())
  );

  protected readonly isGridLayout = computed(
    () =>
      this.grid() &&
      [
        "cols-auto",
        "cols-1",
        "cols-2",
        "cols-3",
        "cols-4",
        "cols-5",
      ].includes(this.activeLayout())
  );

  protected readonly layoutClasses = computed(() => {
    const classes = [
      "js-panel-nav__layout",
      `js-panel-nav__layout--${this.activeLayout()}`,
      `js-panel-nav__gap--${this.layoutGap()}`,
    ];
    if (this.layoutCompact()) classes.push("js-panel-nav__layout--compact");
    if (this.columns() !== "all") {
      classes.push(`js-panel-nav__layout--cols-${this.columns()}`);
    }
    if (!this.grid()) classes.push("js-panel-nav__layout--rows");
    if (this.layoutRight()) classes.push("js-panel-nav__layout--rows-right");
    return classes.join(" ");
  });

  constructor() {
    effect(() => {
      this.activeLayout.set(this.layout());
    });
    effect(() => {
      this.activeCircle.set(this.circle());
    });
    effect(() => {
      this.activeThumb.set(this.thumb());
    });
    effect(() => {
      this.count();
      if (this.refreshPanelScroll) {
        this.refreshPanelScroll();
      }
    });
  }

  protected shouldParse(section: string): boolean {
    const pm = this.parseMarkdown();
    if (typeof pm === "boolean") return pm;
    const str = String(pm || "");
    return str === "*" || str.includes(section);
  }

  private changeConfig(item: JsNavItemData): void {
    const cfg = item.config;
    if (!cfg) return;
    this.activeConfigIndex.set(cfg.index);
    this.activeLayout.set(cfg.layout);
    this.activeCircle.set(cfg.style === "circle");
    this.activeThumb.set(cfg.style === "thumb");
    this.configChange.emit(cfg);
  }

  protected getGroupLabel(groupName: string, groupItemsCount: number): string {
    if (this.groupLabelShowCount() && groupItemsCount > 1) {
      return `${groupName} (${groupItemsCount})`;
    }
    return groupName;
  }

  protected openSearch(): void {
    this.searchOpen.set(true);
    queueMicrotask(() => {
      this.filterRef()?.nativeElement.focus();
    });
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.query.set(value);
    this.searchChange.emit(value);
  }

  protected clearSearch(): void {
    if (this.query().length) {
      this.query.set("");
      this.searchChange.emit("");
      queueMicrotask(() => {
        this.filterRef()?.nativeElement.focus();
      });
    } else {
      this.searchOpen.set(false);
      queueMicrotask(() => {
        this.searchTriggerRef()?.nativeElement.focus();
      });
    }
  }

  protected onItemClick(payload: JsNavItemClickEvent): void {
    this.itemClick.emit(payload);
    this.itemSelect.emit({ item: payload.item, event: payload.event });
  }
}
