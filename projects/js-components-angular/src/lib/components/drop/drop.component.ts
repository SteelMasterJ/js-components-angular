import {
  DOCUMENT,
  NgComponentOutlet,
  NgTemplateOutlet,
  isPlatformBrowser,
} from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  Type,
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
  JsNavItemData,
  JsNavSelectEvent,
  JsParseMarkdown,
  JsTabChangeEvent,
  JsTabItem,
  JsTheme,
} from "../../types";
import { computeDropdownPlacement } from "../../utils/position";
import { createUid } from "../../utils/uid";
import { JsIcon } from "../icon/icon.component";
import { JsNavList } from "../nav-list/nav-list.component";
import { JsTabs } from "../tabs/tabs.component";

@Component({
  selector: "js-drop",
  standalone: true,
  imports: [
    JsIcon,
    JsNavList,
    JsTabs,
    JsSlotDirective,
    NgComponentOutlet,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #rootRef
      class="js-drop"
      [class.js-drop--triggered]="hasTrigger()"
      (keydown)="onKeydown($event)"
    >
      <div
        #triggerWrapRef
        class="js-drop__trigger-wrap"
        [hidden]="!hasTrigger()"
      >
        @if (slotMap()['trigger']; as triggerTpl) {
          <ng-container
            [ngTemplateOutlet]="triggerTpl"
            [ngTemplateOutletContext]="{
              open: isOpen(),
              toggle: boundToggle,
              panelId: panelId
            }"
          />
        } @else {
          <span #projectedTriggerRef class="js-slot-projected"><ng-content select="[js-trigger]" /></span>
          @if (triggerLabel() || triggerIcon()) {
            <button
              #triggerBtnRef
              type="button"
              class="js-drop__trigger js-slot-fallback"
              [attr.aria-label]="!triggerLabel() ? ariaLabel() : null"
              [attr.aria-expanded]="isOpen() ? 'true' : 'false'"
              aria-haspopup="true"
              [attr.aria-controls]="isOpen() ? panelId : null"
              (click)="toggle()"
            >
              @if (triggerIcon()) {
                <js-icon [name]="triggerIcon()" />
              }
              @if (triggerLabel()) {
                <span>{{ triggerLabel() }}</span>
              }
              <js-icon
                name="caret-down"
                class="js-drop__caret"
                [class.js-drop__caret--open]="isOpen()"
              />
            </button>
          }
        }
      </div>

      @if (panelVisible()) {
        <div
          [id]="panelId"
          #panelRef
          [class]="panelClasses()"
          [style.--js-drop-shift]="panelOffsetX() ? panelOffsetX() + 'px' : null"
          [attr.role]="hasTrigger() ? 'region' : null"
          [attr.aria-label]="hasTrigger() ? ariaLabel() : null"
        >
          @if (slotMap()['default']; as defaultTpl) {
            <ng-container
              [ngTemplateOutlet]="defaultTpl"
              [ngTemplateOutletContext]="{ close: boundClose }"
            />
          } @else if (component(); as comp) {
            <ng-container
              *ngComponentOutlet="comp; inputs: componentProps()"
            />
          } @else if (tabs() && items().length) {
            <js-tabs
              [(value)]="activeTab"
              [items]="tabItems()"
              [theme]="theme()"
              size="sm"
              [parseMarkdown]="!!parseMarkdown()"
              [ariaLabel]="ariaLabel()"
              (tabChange)="tabChange.emit($event)"
            >
              <ng-template jsSlot="panel" let-tab>
                <js-nav-list
                  [theme]="theme()"
                  [items]="tab.items || []"
                  [parseMarkdown]="parseMarkdown()"
                  [menu]="true"
                  [ariaLabel]="tab.label ? tab.label + ' menu' : ariaLabel()"
                  (itemSelect)="onListSelect($event)"
                />
              </ng-template>
            </js-tabs>
          } @else if (items().length) {
            <js-nav-list
              [theme]="theme()"
              [items]="items()"
              [parseMarkdown]="parseMarkdown()"
              [menu]="true"
              [ariaLabel]="ariaLabel()"
              (itemSelect)="onListSelect($event)"
            />
          } @else {
            <ng-content />
          }
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: inline-block;
      max-width: 100%;
    }

    .js-drop {
      position: relative;
      display: inline-block;
      max-width: 100%;
      font-family: var(--js-font-family);
    }

    .js-drop__trigger-wrap {
      display: inline-flex;
    }

    .js-drop__trigger {
      display: inline-flex;
      align-items: center;
      gap: var(--js-space-2);
      min-height: var(--js-touch-min);
      padding: 0.45rem 0.85rem;
      border: 1px solid var(--js-color-border-strong);
      border-radius: var(--js-radius-md);
      background-color: var(--js-color-surface);
      color: var(--js-color-text);
      font-family: inherit;
      font-size: var(--js-font-size-sm);
      font-weight: 600;
      cursor: pointer;
      transition: background-color var(--js-transition-fast);
    }

    .js-drop__trigger:hover {
      background-color: var(--js-color-surface-hover);
    }

    .js-drop__trigger:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: var(--js-focus-offset);
    }

    .js-drop__caret {
      transition: transform var(--js-transition-fast);
    }

    .js-drop__caret--open {
      transform: rotate(180deg);
    }

    .js-drop__panel {
      min-width: 11.5rem;
      max-width: calc(100vw - 1.5rem);
      padding: var(--js-space-2);
      border-radius: var(--js-radius-md);
      box-shadow: var(--js-shadow-md);
      text-align: left;
    }

    .js-drop__panel--floating {
      position: absolute;
      top: calc(100% + 0.35rem);
      left: 0;
      z-index: var(--js-z-dropdown);
      transform: translateX(var(--js-drop-shift, 0px));
    }

    .js-drop__panel--above {
      top: auto;
      bottom: calc(100% + 0.35rem);
    }

    .js-drop__panel--right {
      left: auto;
      right: 0;
    }

    .js-drop__panel--dark {
      background-color: var(--js-color-surface-dark);
      color: var(--js-color-text-inverse);
      border: 1px solid var(--js-color-divider-dark);
    }

    .js-drop__panel--light {
      background-color: var(--js-color-surface);
      color: var(--js-color-text);
      border: 1px solid var(--js-color-border);
    }

    .js-drop__panel--sm {
      width: min(13rem, calc(100vw - 1.5rem));
    }

    .js-drop__panel--md {
      width: min(18rem, calc(100vw - 1.5rem));
    }

    .js-drop__panel--lg {
      width: min(23rem, calc(100vw - 1.5rem));
    }
  `,
})
export class JsDrop {
  readonly items = input<JsNavItemData[]>([]);
  readonly component = input<Type<unknown> | null>(null);
  readonly componentProps = input<Record<string, unknown>>({});
  readonly triggerLabel = input<string>("");
  readonly triggerIcon = input<string>("");
  readonly open = model<boolean | undefined>(undefined);
  readonly right = input<boolean>(false);
  readonly tabs = input<boolean>(false);
  readonly tabSelected = input<number>(0);
  readonly size = input<"auto" | "sm" | "md" | "lg">("auto");
  readonly theme = input<JsTheme>("dark");
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly closeOnSelect = input<boolean>(true);
  readonly ariaLabel = input<string>("Dropdown menu");

  readonly opened = output<void>();
  readonly closed = output<void>();
  readonly itemSelect = output<JsNavSelectEvent>();
  readonly tabChange = output<JsTabChangeEvent>();

  protected readonly panelId = createUid("js-drop");
  protected readonly activeTab = signal<number | string | null>(0);
  protected readonly panelOpenAbove = signal(false);
  protected readonly panelAlignRight = signal(false);
  protected readonly panelOffsetX = signal(0);
  private readonly hasProjectedTrigger = signal(false);
  private readonly internalOpen = signal(false);

  protected readonly boundToggle = () => this.toggle();
  protected readonly boundClose = (opts?: { restoreFocus?: boolean }) =>
    this.close(opts);

  private readonly rootRef = viewChild<ElementRef<HTMLElement>>("rootRef");
  private readonly triggerWrapRef = viewChild<ElementRef<HTMLElement>>("triggerWrapRef");
  private readonly projectedTriggerRef = viewChild<ElementRef<HTMLElement>>("projectedTriggerRef");
  private readonly triggerBtnRef = viewChild<ElementRef<HTMLButtonElement>>("triggerBtnRef");
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>("panelRef");
  private readonly slots = contentChildren(JsSlotDirective);

  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private listenersAttached = false;

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));
  protected readonly hasTrigger = computed(() =>
    Boolean(
      this.triggerLabel() ||
        this.triggerIcon() ||
        this.slotMap()["trigger"] ||
        this.hasProjectedTrigger()
    )
  );
  protected readonly isControlled = computed(() => this.open() !== undefined);
  protected readonly isOpen = computed(() =>
    this.isControlled() ? Boolean(this.open()) : this.internalOpen()
  );
  protected readonly panelVisible = computed(() =>
    this.hasTrigger() ? this.isOpen() : true
  );
  protected readonly tabItems = computed(
    () => this.items() as unknown as JsTabItem[]
  );

  protected readonly panelClasses = computed(() => {
    const classes = [
      "js-drop__panel",
      `js-drop__panel--${this.size()}`,
      `js-drop__panel--${this.theme()}`,
    ];
    if (this.hasTrigger()) classes.push("js-drop__panel--floating");
    if (this.panelAlignRight()) classes.push("js-drop__panel--right");
    if (this.panelOpenAbove()) classes.push("js-drop__panel--above");
    return classes.join(" ");
  });

  private readonly onDocumentClickBound = (e: MouseEvent) => this.onDocumentClick(e);
  private readonly updatePlacementBound = () => this.updatePlacement();

  constructor() {
    effect(() => {
      this.activeTab.set(this.tabSelected());
    });

    effect(() => {
      const preferRight = this.right();
      if (!this.isOpen()) {
        this.panelAlignRight.set(preferRight);
      }
    });

    effect(() => {
      const projected = this.projectedTriggerRef()?.nativeElement;
      if (projected) {
        this.hasProjectedTrigger.set(projected.childNodes.length > 0);
      }
    });

    effect(() => {
      const open = this.isOpen();
      const triggered = this.hasTrigger();
      if (triggered && open) {
        this.addListeners();
        queueMicrotask(() => this.updatePlacement());
      } else {
        this.removeListeners();
        this.panelOpenAbove.set(false);
        this.panelOffsetX.set(0);
      }
    });

    effect(() => {
      this.activeTab();
      if (this.hasTrigger() && this.isOpen()) {
        queueMicrotask(() => this.updatePlacement());
      }
    });

    this.destroyRef.onDestroy(() => {
      this.removeListeners();
    });
  }

  openPanel(focusTarget: "none" | "first" | "last" = "none"): void {
    if (this.isOpen()) return;
    this.panelOpenAbove.set(false);
    this.panelAlignRight.set(this.right());
    this.panelOffsetX.set(0);
    this.internalOpen.set(true);
    if (this.isControlled()) {
      this.open.set(true);
    }
    this.opened.emit();
    if (focusTarget !== "none") {
      queueMicrotask(() => {
        const panel = this.panelRef()?.nativeElement;
        if (!panel) return;
        const menuItems = Array.from(
          panel.querySelectorAll<HTMLElement>(
            '[role="menuitem"]:not([disabled]):not([aria-disabled="true"])'
          )
        );
        if (!menuItems.length) return;
        const target = focusTarget === "first" ? menuItems[0] : menuItems[menuItems.length - 1];
        target?.focus();
      });
    }
  }

  close({ restoreFocus = false }: { restoreFocus?: boolean } = {}): void {
    if (!this.isOpen()) return;
    this.internalOpen.set(false);
    this.panelOffsetX.set(0);
    if (this.isControlled()) {
      this.open.set(false);
    }
    this.closed.emit();
    if (restoreFocus) {
      const btn =
        this.triggerBtnRef()?.nativeElement ||
        this.triggerWrapRef()?.nativeElement.querySelector<HTMLElement>(
          'button, a[href], [tabindex]:not([tabindex="-1"])'
        );
      if (btn && typeof btn.focus === "function") {
        btn.focus();
      }
    }
  }

  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.openPanel();
    }
  }

  private updatePlacement(): void {
    if (!this.hasTrigger() || !this.isOpen()) return;
    const { openAbove, alignRight, offsetX } = computeDropdownPlacement(
      this.triggerWrapRef()?.nativeElement,
      this.panelRef()?.nativeElement,
      { preferRight: this.right() }
    );
    this.panelOpenAbove.set(openAbove);
    this.panelAlignRight.set(alignRight);
    this.panelOffsetX.set(offsetX);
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
      this.close();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.hasTrigger()) return;

    if (event.key === "Escape" && this.isOpen()) {
      event.stopPropagation();
      this.close({ restoreFocus: true });
      return;
    }

    if (!this.isOpen() && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      const triggerWrap = this.triggerWrapRef()?.nativeElement;
      if (triggerWrap && this.doc.activeElement && triggerWrap.contains(this.doc.activeElement)) {
        event.preventDefault();
        event.stopPropagation();
        this.openPanel(event.key === "ArrowDown" ? "first" : "last");
      }
    }
  }

  protected onListSelect(payload: JsNavSelectEvent): void {
    this.itemSelect.emit(payload);
    const hasSubItems =
      Array.isArray(payload.item?.items) && payload.item.items.length > 0;
    if (this.hasTrigger() && this.closeOnSelect() && !hasSubItems) {
      const panel = this.panelRef()?.nativeElement;
      const focusInside = Boolean(
        panel && this.doc.activeElement && panel.contains(this.doc.activeElement)
      );
      this.close({ restoreFocus: focusInside });
    }
  }
}
