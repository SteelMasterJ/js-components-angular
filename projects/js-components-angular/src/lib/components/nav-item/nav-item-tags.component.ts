import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";
import type { JsNavItemData } from "../../types";
import { JsMarkdown } from "../markdown/markdown.component";

@Component({
  selector: "js-nav-item-tags",
  standalone: true,
  imports: [JsMarkdown],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (stringTags(); as tagStr) {
      <js-markdown
        [parse]="true"
        [textTestId]="item().dataTestId ? item().dataTestId + ':tags' : ''"
        [val]="tagStr"
        class="js-nav-item-tags js-nav-item-tags--md"
      />
    } @else if (arrayTags().length > 0) {
      <span class="js-nav-item-tags" role="group" aria-label="Tags">
        @for (tag of arrayTags(); track $index) {
          <span class="js-nav-item-tags__item">
            <span class="js-tag">{{ tag }}</span>
          </span>
        }
      </span>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
    }

    .js-nav-item-tags {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.25rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .js-nav-item-tags__item {
      display: inline-flex;
    }
  `,
})
export class JsNavItemTags {
  readonly item = input.required<JsNavItemData>();

  protected readonly stringTags = computed(() => {
    const tags = this.item().tags;
    return typeof tags === "string" && tags.length > 0 ? tags : "";
  });

  protected readonly arrayTags = computed(() => {
    const tags = this.item().tags;
    return Array.isArray(tags) ? tags : [];
  });
}
