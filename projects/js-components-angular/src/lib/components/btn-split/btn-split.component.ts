import { ChangeDetectionStrategy, Component, computed, input, output } from "@angular/core";
import type {
  JsBtnSplitGrow,
  JsBtnSplitToggleEvent,
  JsDropSize,
  JsNavItemClickEvent,
  JsNavItemData,
  JsNavItemTheme,
  JsParseMarkdown,
  JsSize,
  JsTheme,
} from "../../types";
import { JsNavItem } from "../nav-item/nav-item.component";

@Component({
  selector: "js-btn-split",
  standalone: true,
  imports: [JsNavItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    "[class.js-host-grow]": "isGrowHost()",
  },
  template: `
    <div
      [class]="'js-btn-split js-btn-split--grow-' + grow()"
      [class.js-btn-split--spaced]="spaced()"
      role="group"
      [attr.aria-label]="resolvedAriaLabel()"
    >
      @for (item of items(); track item.id != null ? item.id : $index) {
        <js-nav-item
          class="js-btn-split__item"
          [item]="item"
          [theme]="item.theme || theme()"
          [circle]="!!(item.circle || circle())"
          [thumb]="!!(item.thumb || thumb())"
          [size]="item.size || size()"
          [dropRight]="item.dropRight !== undefined ? item.dropRight : dropRight()"
          [dropTabs]="!!item.dropTabs"
          [dropTabSelected]="item.dropTabSelected ?? 0"
          [dropSize]="item.dropSize || dropSize()"
          [dropTheme]="item.dropTheme || dropTheme()"
          [parseMarkdown]="item.parseMarkdown || parseMarkdown()"
          (itemClick)="itemClick.emit($event)"
          (dropdownToggle)="dropdownToggle.emit({ open: $event, item: item })"
        />
      }
    </div>
  `,
  styles: `
    :host {
      display: inline-flex;
      min-width: 0;
      max-width: 100%;
    }

    :host(.js-host-grow) {
      display: flex;
      width: 100%;
    }

    .js-btn-split {
      position: relative;
      display: inline-flex;
      flex: 1 1 auto;
      align-items: stretch;
      justify-content: center;
      min-width: 0;
      max-width: 100%;
      gap: 1px;
    }

    .js-btn-split__item {
      display: flex;
    }

    /* Grow modes */
    .js-btn-split--grow-first,
    .js-btn-split--grow-first-hover,
    .js-btn-split--grow-first-hover-1,
    .js-btn-split--grow-last,
    .js-btn-split--grow-all {
      display: flex;
      width: 100%;
    }

    .js-btn-split--grow-first > .js-btn-split__item:first-child,
    .js-btn-split--grow-first-hover > .js-btn-split__item:first-child,
    .js-btn-split--grow-first-hover-1 > .js-btn-split__item:first-child {
      flex: 1 1 auto;
    }

    .js-btn-split--grow-last > .js-btn-split__item:last-child {
      flex: 1 1 auto;
    }

    .js-btn-split--grow-all > .js-btn-split__item {
      flex: 1 1 0;
    }

    /* Spaced pill mode */
    .js-btn-split--spaced {
      justify-content: space-between;
      gap: var(--js-space-2);
    }

    @media (max-width: 480px) {
      .js-btn-split {
        flex-wrap: wrap;
        row-gap: var(--js-space-1);
      }
    }
  `,
})
export class JsBtnSplit {
  readonly items = input<JsNavItemData[]>([]);
  readonly ariaLabel = input<string>("");
  readonly size = input<JsSize>("md");
  readonly grow = input<JsBtnSplitGrow>("none");
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly circle = input<boolean>(false);
  readonly thumb = input<boolean>(false);
  readonly spaced = input<boolean>(false);
  readonly theme = input<JsNavItemTheme>("light");
  readonly dropSize = input<JsDropSize>("auto");
  readonly dropTheme = input<JsTheme>("dark");
  readonly dropRight = input<boolean>(true);

  readonly itemClick = output<JsNavItemClickEvent>();
  readonly dropdownToggle = output<JsBtnSplitToggleEvent>();

  protected readonly isGrowHost = computed(() => this.grow() !== "none");

  protected readonly resolvedAriaLabel = computed(() => {
    if (this.ariaLabel()) return this.ariaLabel();
    const count = this.items().length;
    return `${count} ${count === 1 ? "action" : "actions"}`;
  });
}
