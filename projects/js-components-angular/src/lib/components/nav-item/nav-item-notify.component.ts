import { NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  input,
} from "@angular/core";
import type { JsNavItemData, JsNotifyColor } from "../../types";
import { pluralize } from "../../utils/search";
import { JsIcon } from "../icon/icon.component";

const VALID_COLORS = new Set<string>([
  "grey",
  "gray",
  "blue",
  "green",
  "red",
  "orange",
  "light",
  "white",
]);

@Component({
  selector: "js-nav-item-notify",
  standalone: true,
  imports: [JsIcon, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (hasNotify()) {
      <span
        [class]="'js-nav-item-notify js-nav-item-notify--' + resolvedColor()"
        [class.js-nav-item-notify--count-only]="isCountOnly()"
        [attr.title]="tipText() || null"
        [attr.role]="live() ? 'status' : null"
        [attr.aria-live]="live() ? 'polite' : null"
      >
        @if ((item().notifyCount ?? 0) > 0) {
          <span
            class="js-nav-item-notify__count"
            [attr.aria-hidden]="tipText() ? 'true' : null"
          >{{ item().notifyCount }}</span>
        }
        @if (tipText()) {
          <span class="js-sr-only">{{ tipText() }}</span>
        }
        @if (item().notifyLabel) {
          <span class="js-nav-item-notify__label">{{ item().notifyLabel }}</span>
        }
        <span class="js-slot-projected"><ng-content select="[js-icon]" /></span>
        @if (iconTemplate(); as iconTpl) {
          <span class="js-slot-fallback">
            <ng-container
              [ngTemplateOutlet]="iconTpl"
              [ngTemplateOutletContext]="{ $implicit: item(), item: item() }"
            />
          </span>
        } @else if (item().notifyIcon) {
          <js-icon class="js-slot-fallback" [name]="item().notifyIcon || ''" />
        }
      </span>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      flex-shrink: 0;
    }

    .js-nav-item-notify {
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.25em;
      min-width: 1.65em;
      min-height: 1.65em;
      padding: 0.22em 0.55em;
      border-radius: var(--js-radius-pill);
      font-size: max(0.75rem, 0.78em);
      font-weight: 600;
      font-variant-numeric: proportional-nums;
      line-height: 1;
      text-align: center;
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* Optical balance for numeric-only pills */
    .js-nav-item-notify--count-only {
      gap: 0;
      padding: 0.22em 0.5em 0.22em 0.42em;
    }

    .js-nav-item-notify--orange {
      background-color: var(--js-color-orange);
      color: var(--js-color-text-inverse);
    }

    .js-nav-item-notify--blue {
      background-color: var(--js-color-primary);
      color: var(--js-color-primary-text);
    }

    .js-nav-item-notify--green {
      background-color: var(--js-color-success);
      color: var(--js-color-text-inverse);
    }

    .js-nav-item-notify--red {
      background-color: var(--js-color-danger);
      color: var(--js-color-text-inverse);
    }

    .js-nav-item-notify--grey,
    .js-nav-item-notify--gray {
      background-color: var(--js-color-text-muted);
      color: var(--js-color-text-inverse);
    }

    .js-nav-item-notify--light,
    .js-nav-item-notify--white {
      background-color: var(--js-color-surface);
      color: var(--js-color-text);
      box-shadow: inset 0 0 0 1px var(--js-color-border);
    }
  `,
})
export class JsNavItemNotify {
  readonly item = input.required<JsNavItemData>();
  readonly notifyColor = input<JsNotifyColor>("orange");
  readonly live = input<boolean>(false);
  readonly iconTemplate = input<TemplateRef<unknown> | null>(null);
  readonly hasProjectedIcon = input<boolean>(false);

  protected readonly hasNotify = computed(() => {
    const it = this.item();
    return Boolean(
      (it.notifyCount ?? 0) > 0 ||
        it.notifyLabel ||
        it.notifyIcon ||
        this.iconTemplate() ||
        this.hasProjectedIcon()
    );
  });

  protected readonly isCountOnly = computed(() => {
    const it = this.item();
    return Boolean(
      (it.notifyCount ?? 0) > 0 &&
        !it.notifyLabel &&
        !it.notifyIcon &&
        !this.iconTemplate() &&
        !this.hasProjectedIcon()
    );
  });

  protected readonly resolvedColor = computed(() => {
    const color = this.item().notifyColor || this.notifyColor() || "orange";
    return VALID_COLORS.has(color) ? color : "orange";
  });

  protected readonly tipText = computed(() => {
    const it = this.item();
    if (it.notifyTip) return it.notifyTip;
    if ((it.notifyCount ?? 0) > 0) {
      return pluralize(it.notifyCount!, it.notifyUnits);
    }
    return "";
  });

  protected readonly accessibleLabel = computed(() => {
    if (this.tipText()) return this.tipText();
    if (this.item().notifyLabel) return this.item().notifyLabel!;
    return "";
  });
}
