import { NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  input,
} from "@angular/core";
import type { JsNavItemData } from "../../types";
import { JsIcon } from "../icon/icon.component";

@Component({
  selector: "js-nav-item-actions",
  standalone: true,
  imports: [JsIcon, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="js-nav-item-action js-slot-projected"><ng-content /></span>
    @if (customTemplate(); as tpl) {
      <span class="js-nav-item-action js-slot-fallback">
        <ng-container
          [ngTemplateOutlet]="tpl"
          [ngTemplateOutletContext]="{ item: item(), action: resolvedAction() }"
        />
      </span>
    } @else if (resolvedAction()) {
      <span class="js-nav-item-action js-slot-fallback">
        <js-icon
          [name]="resolvedAction()"
          [color]="item().actionIconColor || ''"
          [spin]="resolvedAction() === 'spinner'"
        />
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

    .js-nav-item-action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 0.9em;
    }

    .js-nav-item-action:empty {
      display: none;
    }
  `,
})
export class JsNavItemActions {
  readonly item = input.required<JsNavItemData>();
  readonly customTemplate = input<TemplateRef<unknown> | null>(null);

  protected readonly resolvedAction = computed(() => {
    const it = this.item();
    const act = it.actionIcon;
    if (act === false) return "";
    if (typeof act === "string" && act.length > 0) return act;
    if (it.linkExt) return "external";
    if (it.wait) return "spinner";
    if (it.check) return "check";
    if (it.arrow) return "chevron-right";
    if (it.items && it.items.length) return "caret-down";
    if (it.kabob) return "ellipsis-vertical";
    return "";
  });
}
