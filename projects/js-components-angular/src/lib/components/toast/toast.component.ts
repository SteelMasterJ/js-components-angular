import { NgTemplateOutlet, isPlatformBrowser } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from "@angular/core";
import { JsPortalDirective } from "../../directives/js-portal.directive";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import { JsToastService } from "../../services/js-toast.service";
import type {
  JsAlertType,
  JsAlertVariant,
  JsNavItemData,
  JsNavItemTheme,
  JsParseMarkdown,
  JsTheme,
  JsToastItem,
  JsToastPosition,
} from "../../types";
import { JsAlert } from "../alert/alert.component";
import { JsNavItem } from "../nav-item/nav-item.component";

const SINGLE_TOAST_ID = "js-toast-single";

interface ToastTimerEntry {
  item: JsToastItem;
  timeoutId: ReturnType<typeof setTimeout> | null;
  startedAt: number;
  remaining: number;
  total: number;
  paused: boolean;
  hovered: boolean;
  focused: boolean;
}

interface ToastViewModel {
  item: JsToastItem;
  dismissible: boolean;
  duration: number;
  actionButtonTheme: JsNavItemTheme;
  actionNavItem: JsNavItemData;
  dismiss: () => void;
}

@Component({
  selector: "js-toast",
  standalone: true,
  imports: [JsAlert, JsNavItem, JsPortalDirective, JsSlotDirective, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [jsPortal]="teleportTo()" [jsPortalDisabled]="disableTeleport()">
      @if (visibleToasts().length) {
        <div
          [class]="'js-toast-region js-toast-region--' + position()"
          role="region"
          [attr.aria-label]="ariaLabel()"
        >
          <div class="js-toast-stack">
            @for (vm of toastViewModels(); track vm.item.id) {
              <div
                class="js-toast-item"
                [class.js-toast-item--paused]="!!pausedIds()[vm.item.id]"
                (mouseenter)="onMouseEnter(vm.item)"
                (mouseleave)="onMouseLeave(vm.item)"
                (focusin)="onFocusIn(vm.item)"
                (focusout)="onFocusOut(vm.item, $event)"
                (keydown.escape)="onEscape($event, vm.item)"
              >
                <js-alert
                  class="js-toast-alert"
                  [type]="vm.item.type || 'info'"
                  [variant]="vm.item.variant || variant()"
                  [theme]="vm.item.theme || theme()"
                  [title]="vm.item.title || ''"
                  [message]="vm.item.message || ''"
                  [icon]="vm.item.icon || ''"
                  [hideIcon]="!!vm.item.hideIcon"
                  [dismissible]="vm.dismissible"
                  [closeLabel]="closeLabel()"
                  [parseMarkdown]="vm.item.parseMarkdown ?? parseMarkdown()"
                  (dismiss)="dismissToast(vm.item)"
                >
                  @if (slotMap()['default'] && isSingleMode()) {
                    <ng-template jsSlot="default">
                      <ng-container
                        [ngTemplateOutlet]="slotMap()['default']!"
                        [ngTemplateOutletContext]="{
                          $implicit: vm.item,
                          item: vm.item,
                          dismiss: vm.dismiss
                        }"
                      />
                    </ng-template>
                  }

                  @if (vm.item.actionLabel || slotMap()['actions']) {
                    <ng-template jsSlot="actions">
                      @if (slotMap()['actions']; as actionsTpl) {
                        <ng-container
                          [ngTemplateOutlet]="actionsTpl"
                          [ngTemplateOutletContext]="{
                            $implicit: vm.item,
                            item: vm.item,
                            dismiss: vm.dismiss
                          }"
                        />
                      } @else if (vm.item.actionLabel) {
                        <js-nav-item
                          size="xs"
                          [theme]="vm.actionButtonTheme"
                          [item]="vm.actionNavItem"
                          (itemClick)="triggerAction(vm.item)"
                        />
                      }
                    </ng-template>
                  }
                </js-alert>

                @if (showProgress() && vm.duration > 0) {
                  <div
                    class="js-toast-progress"
                    [style.--js-toast-duration]="vm.duration + 'ms'"
                    aria-hidden="true"
                  ></div>
                }
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: contents;
    }

    .js-toast-region {
      position: fixed;
      z-index: var(--js-z-toast);
      width: min(calc(100vw - 2rem), 24rem);
      pointer-events: none;
      font-family: var(--js-font-family);
    }

    .js-toast-region--top-right {
      top: var(--js-space-4);
      right: var(--js-space-4);
    }

    .js-toast-region--top-left {
      top: var(--js-space-4);
      left: var(--js-space-4);
    }

    .js-toast-region--top-center {
      top: var(--js-space-4);
      left: 50%;
      transform: translateX(-50%);
    }

    .js-toast-region--bottom-right {
      bottom: var(--js-space-4);
      right: var(--js-space-4);
    }

    .js-toast-region--bottom-left {
      bottom: var(--js-space-4);
      left: var(--js-space-4);
    }

    .js-toast-region--bottom-center {
      bottom: var(--js-space-4);
      left: 50%;
      transform: translateX(-50%);
    }

    .js-toast-stack {
      display: flex;
      flex-direction: column;
      gap: var(--js-space-2);
    }

    .js-toast-item {
      position: relative;
      pointer-events: auto;
      border-radius: var(--js-radius-md);
      box-shadow: var(--js-shadow-lg);
      overflow: hidden;
    }

    .js-toast-alert {
      box-shadow: none;
    }

    .js-toast-progress {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 3px;
      background-color: var(--js-color-primary);
      opacity: 0.65;
      transform-origin: left center;
      animation: js-toast-progress var(--js-toast-duration, 5000ms) linear forwards;
      pointer-events: none;
    }

    .js-toast-item--paused .js-toast-progress {
      animation-play-state: paused;
    }

    @keyframes js-toast-progress {
      from {
        transform: scaleX(1);
      }
      to {
        transform: scaleX(0);
      }
    }

    @media (max-width: 480px) {
      .js-toast-region--top-right,
      .js-toast-region--top-left,
      .js-toast-region--top-center {
        top: var(--js-space-2);
        left: 50%;
        right: auto;
        transform: translateX(-50%);
      }

      .js-toast-region--bottom-right,
      .js-toast-region--bottom-left,
      .js-toast-region--bottom-center {
        bottom: var(--js-space-2);
        left: 50%;
        right: auto;
        transform: translateX(-50%);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .js-toast-progress {
        animation: none;
        display: none;
      }
    }
  `,
})
export class JsToast {
  readonly open = model<boolean | undefined>(undefined);
  readonly items = model<JsToastItem[] | null>(null);
  readonly type = input<JsAlertType>("info");
  readonly title = input<string>("");
  readonly message = input<string>("");
  readonly variant = input<JsAlertVariant>("soft");
  readonly icon = input<string>("");
  readonly hideIcon = input<boolean>(false);
  readonly actionLabel = input<string>("");
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly position = input<JsToastPosition>("bottom-center");
  readonly duration = input<number>(5000);
  readonly autoDismiss = input<boolean>(true);
  readonly dismissible = input<boolean>(true);
  readonly pauseOnHover = input<boolean>(true);
  readonly showProgress = input<boolean>(true);
  readonly maxVisible = input<number>(5);
  readonly theme = input<JsTheme>("light");
  readonly ariaLabel = input<string>("Notifications");
  readonly closeLabel = input<string>("Dismiss notification");
  readonly teleportTo = input<string | HTMLElement>("body");
  readonly disableTeleport = input<boolean>(false);

  readonly dismiss = output<JsToastItem>();
  readonly toastAction = output<JsToastItem>();

  protected readonly pausedIds = signal<Record<string, boolean>>({});
  private readonly timers = new Map<string, ToastTimerEntry>();

  private readonly toastService = inject(JsToastService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly slots = contentChildren(JsSlotDirective);

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));
  protected readonly isSingleMode = computed(() => typeof this.open() === "boolean");

  protected readonly sourceToasts = computed<JsToastItem[]>(() => {
    if (this.isSingleMode()) {
      if (!this.open()) return [];
      return [
        {
          id: SINGLE_TOAST_ID,
          type: this.type(),
          title: this.title(),
          message: this.message(),
          variant: this.variant(),
          theme: this.theme(),
          icon: this.icon(),
          hideIcon: this.hideIcon(),
          actionLabel: this.actionLabel(),
          parseMarkdown: this.parseMarkdown(),
        },
      ];
    }
    const controlled = this.items();
    if (Array.isArray(controlled)) {
      return controlled.map((item, idx) => ({
        ...item,
        id: item.id || `js-toast-item-${idx}`,
      }));
    }
    return this.toastService.items();
  });

  protected readonly visibleToasts = computed(() => {
    const limit = Math.max(1, Number(this.maxVisible()) || 5);
    return this.sourceToasts().slice(0, limit);
  });

  protected readonly toastViewModels = computed<ToastViewModel[]>(() =>
    this.visibleToasts().map((item) => ({
      item,
      dismissible: this.resolveDismissible(item),
      duration: this.effectiveDuration(item),
      actionButtonTheme: this.actionButtonTheme(item),
      actionNavItem: { label: item.actionLabel || "", button: "button" },
      dismiss: () => this.dismissToast(item),
    }))
  );

  constructor() {
    effect(() => {
      const list = this.visibleToasts();
      // Track autoDismiss and duration so timer policy changes re-sync
      this.autoDismiss();
      this.duration();
      untracked(() => this.syncTimers(list));
    });

    this.destroyRef.onDestroy(() => {
      this.clearAllTimers();
    });
  }

  protected dismisser(item: JsToastItem): () => void {
    return () => this.dismissToast(item);
  }

  protected actionNavItem(item: JsToastItem): JsNavItemData {
    return { label: item.actionLabel || "", button: "button" };
  }

  protected resolveDismissible(item: JsToastItem): boolean {
    return item.dismissible !== undefined
      ? Boolean(item.dismissible)
      : this.dismissible();
  }

  protected effectiveDuration(item: JsToastItem): number {
    if (!this.autoDismiss()) return 0;
    if (item.duration !== undefined) {
      if (item.duration === null) return 0;
      return Math.max(0, Number(item.duration) || 0);
    }
    return Math.max(0, Number(this.duration()) || 0);
  }

  protected actionButtonTheme(item: JsToastItem): JsNavItemTheme {
    const resolvedTheme = item.theme || this.theme();
    const resolvedVariant = item.variant || this.variant();
    if (resolvedVariant === "solid" && item.type !== "warning") {
      return "light";
    }
    return resolvedTheme === "dark" ? "light" : "dark";
  }

  private syncTimers(list: JsToastItem[]): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const activeIds = new Set(list.map((item) => item.id));

    for (const id of Array.from(this.timers.keys())) {
      if (!activeIds.has(id)) {
        this.clearTimer(id);
      }
    }

    for (const item of list) {
      const ms = this.effectiveDuration(item);
      if (ms <= 0) {
        if (this.timers.has(item.id)) {
          this.clearTimer(item.id);
        }
        continue;
      }
      const existing = this.timers.get(item.id);
      if (!existing) {
        this.startTimer(item, ms);
      } else {
        existing.item = item;
        if (existing.total !== ms) {
          this.clearTimer(item.id);
          this.startTimer(item, ms);
        }
      }
    }
  }

  private startTimer(item: JsToastItem, ms: number): void {
    if (!isPlatformBrowser(this.platformId) || ms <= 0) return;
    const timeoutId = setTimeout(() => {
      const current = this.timers.get(item.id)?.item ?? item;
      this.dismissToast(current);
    }, ms);
    this.timers.set(item.id, {
      item,
      timeoutId,
      startedAt: Date.now(),
      remaining: ms,
      total: ms,
      paused: false,
      hovered: false,
      focused: false,
    });
  }

  private clearTimer(id: string): void {
    const entry = this.timers.get(id);
    if (entry && entry.timeoutId !== null) {
      clearTimeout(entry.timeoutId);
    }
    this.timers.delete(id);
    if (this.pausedIds()[id]) {
      this.pausedIds.update((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    }
  }

  private clearAllTimers(): void {
    for (const id of Array.from(this.timers.keys())) {
      this.clearTimer(id);
    }
  }

  private pauseTimer(item: JsToastItem, reason: "hover" | "focus"): void {
    const entry = this.timers.get(item.id);
    if (!entry) return;
    if (reason === "hover") entry.hovered = true;
    if (reason === "focus") entry.focused = true;
    if (entry.paused) return;
    if (entry.timeoutId !== null) {
      clearTimeout(entry.timeoutId);
    }
    const elapsed = Date.now() - entry.startedAt;
    entry.remaining = Math.max(0, entry.remaining - elapsed);
    entry.timeoutId = null;
    entry.paused = true;
    this.pausedIds.update((prev) => ({ ...prev, [item.id]: true }));
  }

  private resumeTimer(item: JsToastItem, reason: "hover" | "focus"): void {
    const entry = this.timers.get(item.id);
    if (!entry) return;
    if (reason === "hover") entry.hovered = false;
    if (reason === "focus") entry.focused = false;
    if (!entry.paused || entry.hovered || entry.focused) return;
    entry.paused = false;
    this.pausedIds.update((prev) => {
      const copy = { ...prev };
      delete copy[item.id];
      return copy;
    });

    if (entry.remaining <= 0) {
      this.dismissToast(entry.item);
      return;
    }
    if (isPlatformBrowser(this.platformId)) {
      entry.startedAt = Date.now();
      entry.timeoutId = setTimeout(() => {
        this.dismissToast(entry.item);
      }, entry.remaining);
    }
  }

  protected onMouseEnter(item: JsToastItem): void {
    if (this.pauseOnHover()) {
      this.pauseTimer(item, "hover");
    }
  }

  protected onMouseLeave(item: JsToastItem): void {
    if (this.pauseOnHover()) {
      this.resumeTimer(item, "hover");
    }
  }

  protected onFocusIn(item: JsToastItem): void {
    this.pauseTimer(item, "focus");
  }

  protected onFocusOut(item: JsToastItem, event: FocusEvent): void {
    const current = event.currentTarget as HTMLElement | null;
    const next = event.relatedTarget as Node | null;
    if (current && next && current.contains(next)) {
      return;
    }
    this.resumeTimer(item, "focus");
  }

  protected onEscape(event: Event, item: JsToastItem): void {
    if (!this.resolveDismissible(item)) return;
    event.stopPropagation();
    this.dismissToast(item);
  }

  dismissToast(item: JsToastItem): void {
    this.clearTimer(item.id);
    this.dismiss.emit(item);
    if (this.isSingleMode()) {
      this.open.set(false);
      return;
    }
    const controlled = this.items();
    if (Array.isArray(controlled)) {
      this.items.set(
        controlled.filter(
          (it, idx) => (it.id || `js-toast-item-${idx}`) !== item.id
        )
      );
      return;
    }
    this.toastService.dismiss(item.id);
  }

  protected triggerAction(item: JsToastItem): void {
    if (typeof item.onAction === "function") {
      item.onAction(item);
    }
    this.toastAction.emit(item);
  }
}
