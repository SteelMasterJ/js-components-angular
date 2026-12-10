import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
  output,
} from "@angular/core";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type {
  JsDropPos,
  JsDropSize,
  JsNavItemClickEvent,
  JsNavItemData,
  JsNavItemTheme,
  JsNotifyColor,
  JsParseMarkdown,
  JsSize,
  JsTheme,
} from "../../types";
import { JsNavItem } from "../nav-item/nav-item.component";

@Component({
  selector: "js-panel-nav-item",
  standalone: true,
  imports: [JsNavItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    "[class.js-host-block]": "isBlock()",
  },
  template: `
    <js-nav-item
      [item]="item()"
      [size]="size()"
      [active]="active()"
      [child]="child()"
      [itemRole]="itemRole()"
      [disabled]="disabled()"
      [block]="block()"
      [wrap]="wrap()"
      [wrapLabel]="wrapLabel()"
      [wrapSubLabel]="wrapSubLabel()"
      [inset]="inset()"
      [circle]="circle()"
      [thumb]="thumb()"
      [theme]="theme()"
      [parseMarkdown]="parseMarkdown()"
      [dropRight]="resolvedDropRight()"
      [dropAbove]="resolvedDropAbove()"
      [dropTabs]="dropTabs()"
      [dropTabSelected]="dropTabSelected()"
      [dropSize]="dropSize()"
      [dropTheme]="dropTheme()"
      [notifyColor]="notifyColor()"
      [forwardedSlots]="slotMap()"
      (itemClick)="itemClick.emit($event)"
      (dropdownToggle)="dropdownToggle.emit($event)"
    >
      <ng-content select="[js-tags]" ngProjectAs="[js-tags]" />
      <ng-content select="[js-icon]" ngProjectAs="[js-icon]" />
      <ng-content />
      <ng-content select="[js-notify-icon]" ngProjectAs="[js-notify-icon]" />
      <ng-content select="[js-action]" ngProjectAs="[js-action]" />
      <ng-content select="[js-dropdown]" ngProjectAs="[js-dropdown]" />
    </js-nav-item>
  `,
  styles: `
    :host {
      display: inline-flex;
      min-width: 0;
      max-width: 100%;
    }

    :host(.js-host-block) {
      display: flex;
      width: 100%;
    }

    js-nav-item {
      flex: 1 1 auto;
      width: 100%;
    }
  `,
})
export class JsPanelNavItem {
  readonly item = input.required<JsNavItemData>();
  readonly size = input<JsSize>("md");
  readonly active = input<boolean>(false);
  readonly child = input<boolean>(false);
  readonly itemRole = input<string>("");
  readonly disabled = input<boolean>(false);
  readonly block = input<boolean>(false);
  readonly wrap = input<boolean>(false);
  readonly wrapLabel = input<boolean>(false);
  readonly wrapSubLabel = input<boolean>(false);
  readonly inset = input<boolean>(false);
  readonly circle = input<boolean>(false);
  readonly thumb = input<boolean>(false);
  readonly theme = input<JsNavItemTheme>("light");
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly dropRight = input<boolean>(false);
  readonly dropPos = input<JsDropPos>("bl");
  readonly dropTabs = input<boolean>(false);
  readonly dropTabSelected = input<number>(0);
  readonly dropSize = input<JsDropSize>("auto");
  readonly dropTheme = input<JsTheme>("dark");
  readonly notifyColor = input<JsNotifyColor>("orange");

  readonly itemClick = output<JsNavItemClickEvent>();
  readonly dropdownToggle = output<boolean>();

  private readonly slots = contentChildren(JsSlotDirective);

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));
  protected readonly isBlock = computed(() =>
    Boolean(this.item().block || this.block())
  );

  protected readonly resolvedDropRight = computed(() => {
    const pos = this.item().dropPos || this.dropPos();
    return Boolean(
      this.item().dropRight || this.dropRight() || pos === "br" || pos === "tr"
    );
  });

  protected readonly resolvedDropAbove = computed(() => {
    const pos = this.item().dropPos || this.dropPos();
    return pos === "tl" || pos === "tr";
  });
}
