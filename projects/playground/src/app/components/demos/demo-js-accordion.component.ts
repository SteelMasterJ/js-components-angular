import { Component, signal } from "@angular/core";
import {
  JsAccordion,
  JsIcon,
  JsSlotDirective,
  type JsAccordionItem,
  type JsAccordionValue,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-accordion",
  standalone: true,
  imports: [JsAccordion, JsIcon, JsSlotDirective],
  template: `
    <div class="pg-stack">
      <div class="pg-card">
        <h3>
          Light Theme, Bordered (default), Single-Expand, Icons, Badges &amp;
          Disabled (value={{ singleOpen() ?? 'null' }})
        </h3>
        <js-accordion
          [(value)]="singleOpen"
          [items]="faqItems"
          [headingLevel]="4"
          ariaLabel="Frequently asked questions"
        >
          <ng-template jsSlot="item-shipping">
            <p>
              Focus any accordion header button and press
              <strong>ArrowDown</strong>, <strong>ArrowUp</strong>,
              <strong>Home</strong>, or <strong>End</strong> to move across
              enabled headers (automatically skipping Disabled). Press
              <strong>Enter</strong> or <strong>Space</strong> to toggle.
            </p>
          </ng-template>
          <ng-template jsSlot="item-theming">
            <p>
              Override <code>--js-color-primary</code>,
              <code>--js-color-primary-soft</code>, and
              <code>--js-radius-md</code> in your host stylesheet to match your
              brand while preserving WCAG 2.1 AA contrast.
            </p>
          </ng-template>
          <ng-template jsSlot="item-ssr">
            <p>
              Yes! Deterministic IDs are generated via <code>createUid()</code>
              with zero unguarded <code>window</code> or <code>document</code>
              access.
            </p>
          </ng-template>
        </js-accordion>
      </div>

      <div class="pg-card">
        <h3>
          Dark Theme, Separated Cards, Multiple Open, Small Size &amp; Markdown
          (value={{ multiOpenJson() }})
        </h3>
        <js-accordion
          [(value)]="multiOpen"
          [items]="darkItems"
          [multiple]="true"
          [headingLevel]="4"
          variant="separated"
          theme="dark"
          size="sm"
          [parseMarkdown]="true"
          ariaLabel="Dark multi-expand accordion"
        >
          <ng-template jsSlot="item-icon" let-index="index">
            @if (index === 0) {
              <js-icon>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                  />
                </svg>
              </js-icon>
            }
          </ng-template>
        </js-accordion>
      </div>

      <div class="pg-card">
        <h3>
          Flush Variant, Left Chevron, Non-Collapsible (Always One Open) &amp;
          Large Size
        </h3>
        <js-accordion
          [items]="flushItems"
          [collapsible]="false"
          [headingLevel]="4"
          variant="flush"
          chevronPosition="left"
          size="lg"
          ariaLabel="Quick start steps"
        >
          <ng-template jsSlot="panel" let-item let-index="index">
            <p>
              <strong>Panel {{ index + 1 }}:</strong> {{ item.content }}
            </p>
          </ng-template>
        </js-accordion>
      </div>
    </div>
  `,
})
export class DemoJsAccordion {
  readonly singleOpen = signal<JsAccordionValue>("shipping");
  readonly multiOpen = signal<JsAccordionValue>(["tokens", "a11y"]);

  readonly faqItems: JsAccordionItem[] = [
    {
      id: "shipping",
      label: "How does keyboard navigation work?",
      subLabel: "WAI-ARIA Accordion pattern",
      icon: "info-circle",
      badge: "WCAG AA",
    },
    {
      id: "theming",
      label: "Can I customize colors and spacing?",
      subLabel: "Uses --js-* CSS custom properties",
      icon: "check-circle",
    },
    {
      id: "disabled",
      label: "Archived policy section (Disabled)",
      disabled: true,
      content: "Unavailable content.",
    },
    {
      id: "ssr",
      label: "Is JsAccordion safe for Angular SSR?",
      icon: "bell",
      badge: 2,
    },
  ];

  readonly darkItems: JsAccordionItem[] = [
    {
      id: "tokens",
      label: "**Design Tokens** bl[CSS]",
      content: "Overrides --js-color-surface-dark, --js-color-primary-soft, and --js-transition-fast cleanly.",
    },
    {
      id: "a11y",
      label: "**Accessibility** gn[Verified]",
      content: 'Semantic headings (headingLevel), aria-expanded, aria-controls, and role="region" panels.',
    },
    {
      id: "motion",
      label: "_Reduced Motion_ Support",
      content: "Chevron rotation and hover transitions disable automatically under prefers-reduced-motion: reduce.",
    },
  ];

  readonly flushItems: JsAccordionItem[] = [
    {
      label: "Step 1: Install the package",
      content: "Run npm install @steelmasterj/js-components-angular in your Angular 21 app.",
    },
    {
      label: "Step 2: Import the stylesheet",
      content: "Import @steelmasterj/js-components-angular/style.css once in src/styles.css.",
    },
    {
      label: "Step 3: Compose with slots",
      content: "Use jsSlot=\"item-<id>\", jsSlot=\"item<index>\", or jsSlot=\"panel\" for rich custom content.",
    },
  ];

  multiOpenJson(): string {
    return JSON.stringify(this.multiOpen());
  }
}
