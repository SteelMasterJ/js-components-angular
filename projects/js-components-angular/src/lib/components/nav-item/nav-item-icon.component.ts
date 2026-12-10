import { NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  input,
} from "@angular/core";
import type { JsNavItemData } from "../../types";
import { isSafeImageUrl } from "../../utils/sanitize";
import { JsIcon } from "../icon/icon.component";

@Component({
  selector: "js-nav-item-icon",
  standalone: true,
  imports: [JsIcon, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="js-nav-item-icon js-slot-projected"
      [class.js-nav-item-icon--lg]="isLargeIcon()"
      [style.color]="item().iconColor || null"
    ><ng-content /></span>
    @if (customTemplate(); as tpl) {
      <span
        class="js-nav-item-icon js-slot-fallback"
        [class.js-nav-item-icon--lg]="isLargeIcon()"
        [style.color]="item().iconColor || null"
      >
        <ng-container
          [ngTemplateOutlet]="tpl"
          [ngTemplateOutletContext]="{ $implicit: item(), item: item() }"
        />
      </span>
    } @else if (item().icon) {
      <span
        class="js-nav-item-icon js-slot-fallback"
        [class.js-nav-item-icon--lg]="isLargeIcon()"
        [style.color]="item().iconColor || null"
      >
        <js-icon [name]="item().icon || ''" [label]="item().iconLabel || ''" />
      </span>
    } @else if (safeImgSrc(); as imgSrc) {
      <span
        class="js-nav-item-thumb js-slot-fallback"
        [class.js-nav-item-thumb--lg]="!!item().subLabel || item().imgSize === 'lg'"
        [class.js-nav-item-thumb--full]="thumb() || !!item().thumb"
      >
        <img [src]="imgSrc" [alt]="resolvedAlt()" loading="lazy" />
      </span>
    } @else if (item().number != null) {
      <span
        class="js-nav-item-number js-slot-fallback"
        [class.js-nav-item-number--lg]="!!item().subLabel || item().numberSize === 'lg'"
      >
        {{ item().number }}
      </span>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .js-nav-item-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 1em;
    }

    .js-nav-item-icon:empty {
      display: none;
    }

    .js-nav-item-icon--lg {
      font-size: 1.6em;
    }

    .js-nav-item-thumb {
      display: block;
      flex-shrink: 0;
      width: 2.5em;
      border-radius: var(--js-radius-sm);
      overflow: hidden;
      background-color: var(--js-color-surface-alt);
    }

    .js-nav-item-thumb--lg {
      width: 3.5em;
    }

    .js-nav-item-thumb--full {
      width: 100%;
      border-radius: 0;
    }

    .js-nav-item-thumb > img {
      display: block;
      width: 100%;
      height: auto;
      object-fit: cover;
    }

    .js-nav-item-number {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 1.25em;
      font-weight: 700;
      line-height: 1;
    }

    .js-nav-item-number--lg {
      font-size: 1.75em;
    }
  `,
})
export class JsNavItemIcon {
  readonly item = input.required<JsNavItemData>();
  readonly circle = input<boolean>(false);
  readonly thumb = input<boolean>(false);
  readonly customTemplate = input<TemplateRef<unknown> | null>(null);

  protected readonly isLargeIcon = computed(() => {
    const it = this.item();
    return Boolean(
      it.subLabel &&
        it.label &&
        !(this.circle() || it.circle) &&
        !(this.thumb() || it.thumb)
    );
  });

  protected readonly safeImgSrc = computed(() => {
    const src = this.item().img;
    return src && isSafeImageUrl(src) ? src : "";
  });

  protected readonly resolvedAlt = computed(() => {
    const it = this.item();
    if (typeof it.imgAlt === "string") return it.imgAlt;
    return it.label ? "" : "Item thumbnail";
  });
}
