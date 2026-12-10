import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";
import type { JsNavItemData, JsParseMarkdown } from "../../types";
import { JsMarkdown } from "../markdown/markdown.component";

@Component({
  selector: "js-nav-item-labels",
  standalone: true,
  imports: [JsMarkdown],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (item().label || item().subLabel) {
      <span class="js-nav-item-labels">
        @if (item().label) {
          <span
            class="js-nav-item-labels__main"
            [class.js-nav-item-labels--wrap]="shouldWrapLabel()"
          >
            <js-markdown
              [parse]="shouldParseLabel()"
              [val]="item().label || ''"
              [textTestId]="item().dataTestId ? item().dataTestId + ':label' : ''"
            />
          </span>
        }
        @if (item().subLabel) {
          <span
            class="js-nav-item-labels__sub"
            [class.js-nav-item-labels--wrap]="shouldWrapSubLabel()"
          >
            <js-markdown
              [parse]="shouldParseSubLabel()"
              [val]="item().subLabel || ''"
              [textTestId]="item().dataTestId ? item().dataTestId + ':sublabel' : ''"
            />
          </span>
        }
      </span>
    }
  `,
  styles: `
    :host {
      display: flex;
      min-width: 0;
      flex: 1 1 auto;
    }

    .js-nav-item-labels {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1 1 auto;
      text-align: left;
      line-height: 1.3;
    }

    .js-nav-item-labels__main,
    .js-nav-item-labels__sub {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .js-nav-item-labels__main {
      font-weight: 600;
    }

    .js-nav-item-labels__sub {
      font-size: 0.85em;
      font-weight: 400;
      opacity: 0.85;
    }

    .js-nav-item-labels--wrap {
      white-space: normal;
      overflow: visible;
      text-overflow: unset;
    }
  `,
})
export class JsNavItemLabels {
  readonly item = input.required<JsNavItemData>();
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly wrap = input<boolean>(false);
  readonly wrapLabel = input<boolean>(false);
  readonly wrapSubLabel = input<boolean>(false);

  private readonly resolvedParse = computed(() => {
    const it = this.item();
    return it.parseMarkdown !== undefined ? it.parseMarkdown : this.parseMarkdown();
  });

  protected readonly shouldParseLabel = computed(() => {
    const pm = this.resolvedParse();
    if (typeof pm === "boolean") return pm;
    return Boolean(String(pm || "").match(/\blabel\b|\*/));
  });

  protected readonly shouldParseSubLabel = computed(() => {
    const pm = this.resolvedParse();
    if (typeof pm === "boolean") return pm;
    return Boolean(String(pm || "").match(/\bsubLabel\b|\*/));
  });

  protected readonly shouldWrapLabel = computed(() => {
    const it = this.item();
    return Boolean(this.wrap() || this.wrapLabel() || it.wrap || it.wrapLabel);
  });

  protected readonly shouldWrapSubLabel = computed(() => {
    const it = this.item();
    return Boolean(
      this.wrap() || this.wrapSubLabel() || it.wrap || it.wrapSubLabel
    );
  });
}
