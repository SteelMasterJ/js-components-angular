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
  viewChild,
} from "@angular/core";
import { JsPortalDirective } from "../../directives/js-portal.directive";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type { JsHeadingLevel, JsModalSize } from "../../types";
import { createUid } from "../../utils/uid";
import { JsIcon } from "../icon/icon.component";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

@Component({
  selector: "js-modal",
  standalone: true,
  imports: [JsIcon, JsPortalDirective, NgComponentOutlet, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [jsPortal]="teleportTo()" [jsPortalDisabled]="disableTeleport()">
      @if (open()) {
        <div
          class="js-modal-backdrop"
          (click)="onBackdropClick($event)"
        >
          <section
            #dialogRef
            [class]="'js-modal js-modal--' + size()"
            role="dialog"
            aria-modal="true"
            [attr.aria-labelledby]="hasHeader() ? titleId : null"
            [attr.aria-label]="!hasHeader() ? ariaLabel() : null"
            tabindex="-1"
            (keydown)="onKeydown($event)"
          >
            @if (hasHeader()) {
              <header class="js-modal__header">
                <div class="js-modal__title-wrap">
                  @if (slotMap()['header']; as headerTpl) {
                    <ng-container
                      [ngTemplateOutlet]="headerTpl"
                      [ngTemplateOutletContext]="{ titleId: titleId, close: boundClose }"
                    />
                  } @else {
                    <ng-content select="[js-header]">
                      @if (title()) {
                        @switch (headingLevel()) {
                          @case (1) {
                            <h1 [id]="titleId" class="js-modal__title">{{ title() }}</h1>
                          }
                          @case (2) {
                            <h2 [id]="titleId" class="js-modal__title">{{ title() }}</h2>
                          }
                          @case (3) {
                            <h3 [id]="titleId" class="js-modal__title">{{ title() }}</h3>
                          }
                          @case (4) {
                            <h4 [id]="titleId" class="js-modal__title">{{ title() }}</h4>
                          }
                          @case (5) {
                            <h5 [id]="titleId" class="js-modal__title">{{ title() }}</h5>
                          }
                          @default {
                            <h6 [id]="titleId" class="js-modal__title">{{ title() }}</h6>
                          }
                        }
                      }
                    </ng-content>
                  }
                </div>
                @if (!hideClose()) {
                  <button
                    type="button"
                    class="js-modal__close"
                    [attr.aria-label]="closeLabel()"
                    (click)="close()"
                  >
                    @if (slotMap()['close-icon']; as closeTpl) {
                      <ng-container [ngTemplateOutlet]="closeTpl" />
                    } @else {
                      <ng-content select="[js-close-icon]">
                        <js-icon name="close" />
                      </ng-content>
                    }
                  </button>
                }
              </header>
            }

            <div class="js-modal__body">
              @if (slotMap()['default']; as bodyTpl) {
                <ng-container
                  [ngTemplateOutlet]="bodyTpl"
                  [ngTemplateOutletContext]="{ close: boundClose }"
                />
              } @else if (component(); as comp) {
                <ng-container
                  *ngComponentOutlet="comp; inputs: componentProps()"
                />
              } @else {
                <ng-content />
              }
            </div>

            @if (slotMap()['footer']; as footerTpl) {
              <footer class="js-modal__footer">
                <ng-container
                  [ngTemplateOutlet]="footerTpl"
                  [ngTemplateOutletContext]="{ close: boundClose }"
                />
              </footer>
            } @else {
              <footer class="js-modal__footer"><ng-content select="[js-footer]" /></footer>
            }
          </section>
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: contents;
    }

    .js-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: var(--js-z-modal);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--js-space-4);
      background-color: rgba(15, 23, 42, 0.55);
      overflow-y: auto;
    }

    .js-modal {
      display: flex;
      flex-direction: column;
      width: min(100%, 34rem);
      max-height: calc(100vh - 2rem);
      max-height: calc(100dvh - 2rem);
      background-color: var(--js-color-surface);
      color: var(--js-color-text);
      border: 1px solid var(--js-color-border);
      border-radius: var(--js-radius-lg);
      box-shadow: var(--js-shadow-lg);
      overflow: hidden;
      font-family: var(--js-font-family);
    }

    .js-modal:focus {
      outline: none;
    }

    .js-modal:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: var(--js-focus-offset);
    }

    .js-modal--sm {
      width: min(100%, 24rem);
    }

    .js-modal--md {
      width: min(100%, 34rem);
    }

    .js-modal--lg {
      width: min(100%, 52rem);
    }

    .js-modal--full {
      width: 100%;
      height: calc(100vh - 2rem);
      height: calc(100dvh - 2rem);
    }

    .js-modal__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--js-space-3);
      padding: var(--js-space-4) var(--js-space-5);
      border-bottom: 1px solid var(--js-color-divider);
    }

    .js-modal__title-wrap {
      min-width: 0;
      flex: 1;
    }

    .js-modal__title {
      margin: 0;
      font-size: var(--js-font-size-lg);
      font-weight: 600;
      line-height: 1.3;
      color: var(--js-color-text);
    }

    .js-modal__close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: var(--js-touch-min);
      min-height: var(--js-touch-min);
      padding: var(--js-space-1);
      border: 0;
      border-radius: var(--js-radius-md);
      background: transparent;
      color: var(--js-color-text-muted);
      font-size: 1.125rem;
      cursor: pointer;
      transition: background-color var(--js-transition-fast),
        color var(--js-transition-fast);
    }

    .js-modal__close:hover {
      background-color: var(--js-color-surface-hover);
      color: var(--js-color-text);
    }

    .js-modal__close:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: var(--js-focus-offset);
    }

    .js-modal__body {
      flex: 1;
      overflow-y: auto;
      padding: var(--js-space-5);
      line-height: var(--js-line-height);
    }

    .js-modal__footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: var(--js-space-2);
      padding: var(--js-space-3) var(--js-space-5);
      border-top: 1px solid var(--js-color-divider);
      background-color: var(--js-color-surface-alt);
    }

    .js-modal__footer:empty {
      display: none;
    }

    @media (max-width: 480px) {
      .js-modal-backdrop {
        padding: var(--js-space-2);
      }

      .js-modal__header,
      .js-modal__body,
      .js-modal__footer {
        padding-inline: var(--js-space-4);
      }
    }
  `,
})
export class JsModal {
  readonly open = model<boolean>(false);
  readonly title = input<string>("");
  readonly ariaLabel = input<string>("Dialog");
  readonly headingLevel = input<JsHeadingLevel>(2);
  readonly size = input<JsModalSize>("md");
  readonly closeOnBackdrop = input<boolean>(true);
  readonly closeOnEsc = input<boolean>(true);
  readonly hideClose = input<boolean>(false);
  readonly closeLabel = input<string>("Close dialog");
  readonly component = input<Type<unknown> | null>(null);
  readonly componentProps = input<Record<string, unknown>>({});
  readonly teleportTo = input<string | HTMLElement>("body");
  readonly disableTeleport = input<boolean>(false);

  readonly opened = output<void>();
  readonly closed = output<void>();

  protected readonly titleId = createUid("js-modal-title");
  protected readonly boundClose = () => this.close();

  private readonly dialogRef = viewChild<ElementRef<HTMLElement>>("dialogRef");
  private readonly slots = contentChildren(JsSlotDirective);
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private wasOpen = false;
  private previouslyFocused: Element | null = null;
  private originalBodyOverflow = "";
  private scrollLocked = false;

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));
  protected readonly hasHeader = computed(() =>
    Boolean(this.title() || this.slotMap()["header"] || !this.hideClose())
  );

  constructor() {
    effect(() => {
      const isOpen = this.open();
      if (isOpen && !this.wasOpen) {
        this.wasOpen = true;
        this.onOpen();
      } else if (!isOpen && this.wasOpen) {
        this.wasOpen = false;
        this.onCloseCleanup();
      }
    });

    this.destroyRef.onDestroy(() => {
      this.unlockScroll();
    });
  }

  close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.closed.emit();
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget && this.closeOnBackdrop()) {
      this.close();
    }
  }

  private onOpen(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.previouslyFocused = this.doc.activeElement;
    this.lockScroll();
    this.opened.emit();
    queueMicrotask(() => {
      this.focusInitialElement();
    });
  }

  private onCloseCleanup(): void {
    this.unlockScroll();
    if (
      this.previouslyFocused &&
      this.previouslyFocused instanceof HTMLElement &&
      typeof this.previouslyFocused.focus === "function"
    ) {
      this.previouslyFocused.focus();
    }
    this.previouslyFocused = null;
  }

  private lockScroll(): void {
    if (!isPlatformBrowser(this.platformId) || this.scrollLocked) return;
    this.originalBodyOverflow = this.doc.body.style.overflow;
    this.doc.body.style.overflow = "hidden";
    this.scrollLocked = true;
  }

  private unlockScroll(): void {
    if (!isPlatformBrowser(this.platformId) || !this.scrollLocked) return;
    this.doc.body.style.overflow = this.originalBodyOverflow || "";
    this.scrollLocked = false;
  }

  private getFocusableElements(): HTMLElement[] {
    const dialog = this.dialogRef()?.nativeElement;
    if (!dialog) return [];
    return Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  }

  private focusInitialElement(): void {
    const focusable = this.getFocusableElements();
    if (focusable.length > 0) {
      focusable[0].focus();
    } else {
      this.dialogRef()?.nativeElement.focus();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && this.closeOnEsc()) {
      event.stopPropagation();
      this.close();
      return;
    }

    if (event.key === "Tab") {
      const focusable = this.getFocusableElements();
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && this.doc.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && this.doc.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }
}
