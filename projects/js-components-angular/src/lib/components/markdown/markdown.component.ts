import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";
import type { JsParseMarkdown } from "../../types";
import { escapeHtml, isSafeUrl } from "../../utils/sanitize";

const VALID_TAG_COLORS = new Set([
  "bl",
  "db",
  "lb",
  "lt",
  "wh",
  "dk",
  "yw",
  "or",
  "pu",
  "gn",
  "rd",
]);

@Component({
  selector: "js-markdown",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (shouldParse()) {
      <span
        class="js-md"
        [attr.title]="showTitle() ? plainText() : null"
        [attr.data-test-id]="textTestId() || null"
        [innerHTML]="parsedHtml()"
      ></span>
    } @else {
      <span
        class="js-md"
        [attr.data-test-id]="textTestId() || null"
      >{{ val() }}</span>
    }
  `,
  styles: `
    :host {
      display: inline;
    }

    .js-md {
      overflow-wrap: anywhere;
    }
  `,
})
export class JsMarkdown {
  readonly val = input<string>("");
  readonly parse = input<JsParseMarkdown>(false);
  readonly showTitle = input<boolean>(false);
  readonly textTestId = input<string>("");

  protected readonly shouldParse = computed(() => {
    const p = this.parse();
    if (Array.isArray(p)) {
      return p.length > 0;
    }
    return Boolean(p);
  });

  protected readonly parsedHtml = computed(() => this.parseMarkdown(this.val()));
  protected readonly plainText = computed(() => this.stripMarkdown(this.val()));

  private parseMarkdown(raw: string): string {
    if (!raw) return "";
    let output = escapeHtml(raw);

    // Markdown links: [Label](https://example.com)
    output = output.replace(
      /\[([^\]]+)\]\(([^)\s]+)\)/g,
      (_match, label: string, url: string) => {
        if (!isSafeUrl(url)) return label;
        return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
      }
    );

    // Bold: **text** or *text*
    output = output.replace(/\*\*([^*<\n]+)\*\*/g, "<strong>$1</strong>");
    output = output.replace(
      /(?<!\*)\*([^*<\n]+)\*(?!\*)/g,
      "<strong>$1</strong>"
    );

    // Italic: _text_ (semantic <em>)
    output = output.replace(
      /(^|\s)_([^_<\n]+)_(?=\s|$|[.,!?;:])/g,
      "$1<em>$2</em>"
    );

    // Colored tags: bl[Info], gn[Active], rd[Alert], etc.
    output = output.replace(
      /(^|\s)([a-z]{2})\[([^[\]<\n]+)\](?=\s|$|[.,!?;:])/gi,
      (match, lead: string, code: string, text: string) => {
        const key = code.toLowerCase();
        if (!VALID_TAG_COLORS.has(key)) return match;
        return `${lead}<span class="js-tag js-tag--${key}">${text}</span>`;
      }
    );

    // Default tags: [Tag]
    output = output.replace(
      /(^|\s)\[([^[\]<\n]+)\](?=\s|$|[.,!?;:])/g,
      '$1<span class="js-tag">$2</span>'
    );

    // Standalone safe URLs (not already inside an href="...")
    output = output.replace(
      /(^|\s)(https?:\/\/[^\s<]+)/g,
      (match, lead: string, url: string) => {
        if (!isSafeUrl(url)) return match;
        return `${lead}<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`;
      }
    );

    return output;
  }

  private stripMarkdown(raw: string): string {
    if (!raw) return "";
    return String(raw)
      .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1")
      .replace(/\*\*([^*<\n]+)\*\*/g, "$1")
      .replace(/\*([^*<\n]+)\*/g, "$1")
      .replace(/(^|\s)_([^_<\n]+)_(?=\s|$|[.,!?;:])/g, "$1$2")
      .replace(/(^|\s)[a-z]{2}\[([^[\]<\n]+)\]/gi, "$1$2")
      .replace(/\[([^[\]<\n]+)\]/g, "$1")
      .trim();
  }
}
