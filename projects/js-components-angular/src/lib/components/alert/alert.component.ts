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
  viewChild,
} from "@angular/core";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type {
  JsAlertRole,
  JsAlertType,
  JsAlertVariant,
  JsAriaLive,
  JsParseMarkdown,
  JsTheme,
} from "../../types";
import { JsIcon } from "../icon/icon.component";
import { JsMarkdown } from "../markdown/markdown.component";

const TYPE_ICONS: Record<JsAlertType, string> = {
  info: "info-circle",
  success: "check-circle",
  warning: "triangle-exclamation",
  danger: "danger-circle",
};

@Component({
  selector: "js-alert",
  standalone: true,
  imports: [JsIcon, JsMarkdown, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div
        #rootRef
        [class]="
          'js-alert js-alert--' +
          type() +
          ' js-alert--' +
          variant() +
          ' js-alert--' +
          theme() +
          ' js-alert--' +
          size()
        "
        [attr.role]="resolvedRole() || null"
        [attr.aria-live]="resolvedAriaLive() || null"
        [attr.tabindex]="alertTabindex()"
      >
        @if (!hideIcon()) {
          <span class="js-alert__icon">
            @if (slotMap()['icon']; as iconTpl) {
              <ng-container
                [ngTemplateOutlet]="iconTpl"
                [ngTemplateOutletContext]="{ type: type(), iconName: resolvedIcon() }"
              />
            } @else {
              <ng-content select="[js-icon]">
                <js-icon [name]="resolvedIcon()" />
              </ng-content>
            }
          </span>
        }

        <div class="js-alert__body">
          @if (slotMap()['title']; as titleTpl) {
            <div class="js-alert__title">
              <ng-container [ngTemplateOutlet]="titleTpl" />
            </div>
          } @else if (title()) {
            <div class="js-alert__title">
              <js-markdown [parse]="shouldParse('title')" [val]="title()" />
            </div>
          } @else {
            <div class="js-alert__title js-alert__slot-projected"><ng-content select="[js-title]" /></div>
          }

          @if (slotMap()['default']; as bodyTpl) {
            <div class="js-alert__content">
              <ng-container [ngTemplateOutlet]="bodyTpl" />
            </div>
          } @else if (message()) {
            <div class="js-alert__content">
              <js-markdown [parse]="shouldParse('message')" [val]="message()" />
            </div>
          } @else {
            <div class="js-alert__content js-alert__slot-projected"><ng-content /></div>
          }

          @if (slotMap()['actions']; as actionsTpl) {
            <div class="js-alert__actions">
              <ng-container
                [ngTemplateOutlet]="actionsTpl"
                [ngTemplateOutletContext]="{ dismiss: boundDismiss }"
              />
            </div>
          } @else {
            <div class="js-alert__actions js-alert__slot-projected"><ng-content select="[js-actions]" /></div>
          }
        </div>

        @if (dismissible()) {
          <button
            type="button"
            class="js-alert__close"
            [attr.aria-label]="closeLabel()"
            (click)="dismissAlert()"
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
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }

    .js-alert {
      --js-alert-bg: var(--js-color-info-soft);
      --js-alert-border: var(--js-color-info-border);
      --js-alert-accent: var(--js-color-info);
      --js-alert-fg: var(--js-color-info-text);
      --js-alert-icon-fg: var(--js-color-info);
      --js-alert-close-hover: var(--js-color-hover-overlay);
      --js-alert-focus-color: var(--js-color-focus);

      display: flex;
      align-items: center;
      gap: var(--js-space-3);
      width: 100%;
      box-sizing: border-box;
      padding: var(--js-space-3) var(--js-space-4);
      border: 1px solid var(--js-alert-border);
      border-inline-start-width: 4px;
      border-inline-start-color: var(--js-alert-accent);
      border-radius: var(--js-radius-md);
      background-color: var(--js-alert-bg);
      color: var(--js-alert-fg);
      font-family: var(--js-font-family);
      font-size: var(--js-font-size-sm);
      line-height: var(--js-line-height);
    }

    .js-alert__slot-projected:empty {
      display: none;
    }

    .js-alert:focus-visible {
      outline: 2px solid var(--js-alert-focus-color);
      outline-offset: var(--js-focus-offset);
    }

    .js-alert--sm {
      gap: var(--js-space-2);
      padding: var(--js-space-2) var(--js-space-3);
      font-size: var(--js-font-size-xs);
    }

    /* Light theme semantic palettes (soft default) */
    .js-alert--info {
      --js-alert-bg: var(--js-color-info-soft);
      --js-alert-border: var(--js-color-info-border);
      --js-alert-accent: var(--js-color-info);
      --js-alert-fg: var(--js-color-info-text);
      --js-alert-icon-fg: var(--js-color-info);
    }

    .js-alert--success {
      --js-alert-bg: var(--js-color-success-soft);
      --js-alert-border: var(--js-color-success-border);
      --js-alert-accent: var(--js-color-success);
      --js-alert-fg: var(--js-color-success-text);
      --js-alert-icon-fg: var(--js-color-success);
    }

    .js-alert--warning {
      --js-alert-bg: var(--js-color-warning-soft);
      --js-alert-border: var(--js-color-warning-border);
      --js-alert-accent: var(--js-color-warning-border);
      --js-alert-fg: var(--js-color-warning-text-strong);
      --js-alert-icon-fg: var(--js-color-warning-text-strong);
    }

    .js-alert--danger {
      --js-alert-bg: var(--js-color-danger-soft);
      --js-alert-border: var(--js-color-danger-border);
      --js-alert-accent: var(--js-color-danger);
      --js-alert-fg: var(--js-color-danger-text);
      --js-alert-icon-fg: var(--js-color-danger);
    }

    /* Solid variant */
    .js-alert--solid {
      border-inline-start-width: 1px;
      --js-alert-focus-color: currentColor;
    }

    .js-alert--solid.js-alert--info {
      --js-alert-bg: var(--js-color-info);
      --js-alert-border: var(--js-color-primary-hover);
      --js-alert-accent: var(--js-color-primary-hover);
      --js-alert-fg: var(--js-color-text-inverse);
      --js-alert-icon-fg: var(--js-color-text-inverse);
      --js-alert-close-hover: var(--js-color-hover-overlay-inverse);
    }

    .js-alert--solid.js-alert--success {
      --js-alert-bg: var(--js-color-success);
      --js-alert-border: var(--js-color-success-hover);
      --js-alert-accent: var(--js-color-success-hover);
      --js-alert-fg: var(--js-color-text-inverse);
      --js-alert-icon-fg: var(--js-color-text-inverse);
      --js-alert-close-hover: var(--js-color-hover-overlay-inverse);
    }

    .js-alert--solid.js-alert--warning {
      --js-alert-bg: var(--js-color-warning);
      --js-alert-border: var(--js-color-warning-border);
      --js-alert-accent: var(--js-color-warning-border);
      --js-alert-fg: var(--js-color-warning-text);
      --js-alert-icon-fg: var(--js-color-warning-text);
      --js-alert-close-hover: var(--js-color-hover-overlay);
    }

    .js-alert--solid.js-alert--danger {
      --js-alert-bg: var(--js-color-danger);
      --js-alert-border: var(--js-color-danger-hover);
      --js-alert-accent: var(--js-color-danger-hover);
      --js-alert-fg: var(--js-color-text-inverse);
      --js-alert-icon-fg: var(--js-color-text-inverse);
      --js-alert-close-hover: var(--js-color-hover-overlay-inverse);
    }

    /* Outline variant */
    .js-alert--outline.js-alert--light {
      --js-alert-bg: var(--js-color-surface);
    }

    /* Dark theme (soft and outline) */
    .js-alert--dark.js-alert--soft,
    .js-alert--dark.js-alert--outline {
      --js-alert-close-hover: var(--js-color-hover-overlay-inverse);
      --js-alert-focus-color: currentColor;
    }

    .js-alert--dark.js-alert--soft.js-alert--info {
      --js-alert-bg: var(--js-color-info-dark-bg);
      --js-alert-border: var(--js-color-info-dark-border);
      --js-alert-accent: var(--js-color-info-border);
      --js-alert-fg: var(--js-color-info-dark-text);
      --js-alert-icon-fg: var(--js-color-info-dark-text);
    }

    .js-alert--dark.js-alert--soft.js-alert--success {
      --js-alert-bg: var(--js-color-success-dark-bg);
      --js-alert-border: var(--js-color-success-dark-border);
      --js-alert-accent: var(--js-color-success-border);
      --js-alert-fg: var(--js-color-success-dark-text);
      --js-alert-icon-fg: var(--js-color-success-dark-text);
    }

    .js-alert--dark.js-alert--soft.js-alert--warning {
      --js-alert-bg: var(--js-color-warning-dark-bg);
      --js-alert-border: var(--js-color-warning-dark-border);
      --js-alert-accent: var(--js-color-warning);
      --js-alert-fg: var(--js-color-warning-dark-text);
      --js-alert-icon-fg: var(--js-color-warning-dark-text);
    }

    .js-alert--dark.js-alert--soft.js-alert--danger {
      --js-alert-bg: var(--js-color-danger-dark-bg);
      --js-alert-border: var(--js-color-danger-dark-border);
      --js-alert-accent: var(--js-color-danger-border);
      --js-alert-fg: var(--js-color-danger-dark-text);
      --js-alert-icon-fg: var(--js-color-danger-dark-text);
    }

    .js-alert--dark.js-alert--outline {
      --js-alert-bg: var(--js-color-surface-dark);
    }

    .js-alert--dark.js-alert--outline.js-alert--info {
      --js-alert-border: var(--js-color-info-dark-border);
      --js-alert-accent: var(--js-color-info-border);
      --js-alert-fg: var(--js-color-info-dark-text);
      --js-alert-icon-fg: var(--js-color-info-dark-text);
    }

    .js-alert--dark.js-alert--outline.js-alert--success {
      --js-alert-border: var(--js-color-success-dark-border);
      --js-alert-accent: var(--js-color-success-border);
      --js-alert-fg: var(--js-color-success-dark-text);
      --js-alert-icon-fg: var(--js-color-success-dark-text);
    }

    .js-alert--dark.js-alert--outline.js-alert--warning {
      --js-alert-border: var(--js-color-warning-dark-border);
      --js-alert-accent: var(--js-color-warning);
      --js-alert-fg: var(--js-color-warning-dark-text);
      --js-alert-icon-fg: var(--js-color-warning-dark-text);
    }

    .js-alert--dark.js-alert--outline.js-alert--danger {
      --js-alert-border: var(--js-color-danger-dark-border);
      --js-alert-accent: var(--js-color-danger-border);
      --js-alert-fg: var(--js-color-danger-dark-text);
      --js-alert-icon-fg: var(--js-color-danger-dark-text);
    }

    .js-alert__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 1.15rem;
      color: var(--js-alert-icon-fg);
    }

    .js-alert--sm .js-alert__icon {
      font-size: 1rem;
    }

    .js-alert__body {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: var(--js-space-1);
    }

    .js-alert__title {
      margin: 0;
      font-weight: 700;
      font-size: var(--js-font-size-sm);
      line-height: 1.35;
    }

    .js-alert--sm .js-alert__title {
      font-size: var(--js-font-size-xs);
    }

    .js-alert__content {
      min-width: 0;
      word-wrap: break-word;
    }

    .js-alert__actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--js-space-2);
      margin-top: var(--js-space-1);
    }

    .js-alert__close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      min-width: var(--js-touch-min);
      min-height: var(--js-touch-min);
      margin: 0 calc(-1 * var(--js-space-2)) 0 0;
      padding: var(--js-space-1);
      border: 0;
      border-radius: var(--js-radius-md);
      background: transparent;
      color: inherit;
      font-size: 1rem;
      cursor: pointer;
      transition: background-color var(--js-transition-fast);
    }

    .js-alert__close:hover {
      background-color: var(--js-alert-close-hover);
    }

    .js-alert__close:focus-visible {
      outline: 2px solid var(--js-alert-focus-color);
      outline-offset: var(--js-focus-offset);
    }

    @media (max-width: 480px) {
      .js-alert {
        padding: var(--js-space-3);
      }
    }
  `,
})
export class JsAlert {
  readonly open = model<boolean>(true);
  readonly type = input<JsAlertType>("info");
  readonly variant = input<JsAlertVariant>("soft");
  readonly theme = input<JsTheme>("light");
  readonly size = input<"sm" | "md">("md");
  readonly title = input<string>("");
  readonly message = input<string>("");
  readonly icon = input<string>("");
  readonly hideIcon = input<boolean>(false);
  readonly dismissible = input<boolean>(false);
  readonly closeLabel = input<string>("Dismiss alert");
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly role = input<JsAlertRole>("");
  readonly ariaLive = input<JsAriaLive>("");
  readonly alertTabindex = input<number | null>(null);

  readonly dismiss = output<void>();

  protected readonly boundDismiss = () => this.dismissAlert();

  private readonly rootRef = viewChild<ElementRef<HTMLElement>>("rootRef");
  private readonly slots = contentChildren(JsSlotDirective);

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));
  protected readonly resolvedIcon = computed(
    () => this.icon() || TYPE_ICONS[this.type()] || "info-circle"
  );

  protected readonly resolvedRole = computed(() => {
    if (this.role()) return this.role();
    return this.type() === "danger" || this.type() === "warning"
      ? "alert"
      : "status";
  });

  protected readonly resolvedAriaLive = computed(() => {
    if (this.ariaLive()) return this.ariaLive();
    if (this.resolvedRole() === "alert") return "assertive";
    if (this.resolvedRole() === "status") return "polite";
    return "";
  });

  protected shouldParse(section: string): boolean {
    const pm = this.parseMarkdown();
    if (typeof pm === "boolean") return pm;
    if (Array.isArray(pm)) return pm.includes("*") || pm.includes(section);
    const str = String(pm || "").trim();
    return str === "*" || str.split(/[\s,]+/).includes(section);
  }

  dismissAlert(): void {
    this.open.set(false);
    this.dismiss.emit();
  }

  focus(): void {
    const el = this.rootRef()?.nativeElement;
    if (el && typeof el.focus === "function") {
      el.focus();
    }
  }
}
