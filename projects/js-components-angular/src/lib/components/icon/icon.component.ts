import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";
import { getBuiltinIconPath } from "../../utils/icons";

@Component({
  selector: "js-icon",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="js-icon"
      [class.js-icon--spin]="spin()"
      [style.color]="color() || null"
      [attr.role]="label() ? 'img' : null"
      [attr.aria-label]="label() || null"
      [attr.aria-hidden]="label() ? null : 'true'"
    >
      <ng-content>
        @if (builtinPath(); as path) {
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            focusable="false"
            aria-hidden="true"
          >
            <path [attr.d]="path" />
          </svg>
        } @else if (iconClass()) {
          <span [class]="iconClass()" aria-hidden="true"></span>
        }
      </ng-content>
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
      vertical-align: middle;
    }

    .js-icon > svg {
      fill: none;
    }
  `,
})
export class JsIcon {
  readonly name = input<string>("");
  readonly iconClass = input<string>("");
  readonly color = input<string>("");
  readonly label = input<string>("");
  readonly spin = input<boolean>(false);

  protected readonly builtinPath = computed(() => getBuiltinIconPath(this.name()));
}
