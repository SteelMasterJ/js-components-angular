import { NgComponentOutlet } from "@angular/common";
import { Component, DestroyRef, computed, inject, signal } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import {
  JsNavItem,
  JsPanel,
  JsTitleBar,
  JsToastService,
  type JsNavItemData,
  type JsTitleBarCrumb,
} from "@steelmasterj/js-components-angular";
import { ApiReferenceSectionComponent } from "../components/api-reference-section.component";
import { getAdjacentDocs, getComponentDoc } from "../data/component-registry";
import { NotFoundViewComponent } from "./not-found-view.component";

@Component({
  selector: "pg-component-doc-view",
  standalone: true,
  imports: [
    JsNavItem,
    JsPanel,
    JsTitleBar,
    ApiReferenceSectionComponent,
    NotFoundViewComponent,
    NgComponentOutlet,
  ],
  template: `
    @if (doc(); as d) {
      <div class="site-container pg-doc">
        <js-title-bar
          [headingLevel]="1"
          [title]="d.name + ' (<' + d.selector + '>)'"
          [subTitle]="d.summary"
          [description]="d.description"
          [icon]="d.icon"
          background="#ffffff"
          [crumbs]="crumbs()"
          [buttons]="headerButtons()"
        />

        <js-panel
          as="section"
          [headingLevel]="2"
          title="Overview, Quick Start & Accessibility"
          icon="info-circle"
          [scroll]="false"
          height="auto"
        >
          <div class="pg-doc__overview">
            <div class="pg-stack">
              <h3 class="pg-doc__subhead">Quick Start</h3>
              <pre class="pg-code-block"><code>{{ fullSnippet() }}</code></pre>
            </div>

            <div class="pg-stack">
              <h3 class="pg-doc__subhead">WCAG 2.1 AA &amp; Semantics</h3>
              <ul class="pg-doc__a11y">
                @for (note of d.accessibilityNotes; track $index) {
                  <li>{{ note }}</li>
                }
              </ul>
            </div>
          </div>

          @if (d.slug === 'js-nav-item') {
            <div class="pg-doc__related">
              <h3 class="pg-doc__subhead">Composed Sub-Components</h3>
              <div class="pg-row">
                @for (sub of subComponentLinks; track sub.slug) {
                  <js-nav-item
                    size="sm"
                    theme="lightblue"
                    [item]="{
                      label: sub.label,
                      arrow: true,
                      link: '/components/' + sub.slug
                    }"
                  />
                }
              </div>
            </div>
          } @else if (d.slug.startsWith('js-nav-item-')) {
            <div class="pg-doc__related">
              <h3 class="pg-doc__subhead">Parent Component</h3>
              <div class="pg-row">
                <js-nav-item
                  size="sm"
                  theme="lightblue"
                  [item]="{
                    label: 'Back to JsNavItem',
                    icon: 'chevron-left',
                    link: '/components/js-nav-item'
                  }"
                />
              </div>
            </div>
          }
        </js-panel>

        <pg-api-reference-section [doc]="d" />

        <js-panel
          as="section"
          [headingLevel]="2"
          [title]="d.name + ' Variations Suite'"
          icon="table-cells"
          [scroll]="false"
          height="auto"
        >
          <ng-container *ngComponentOutlet="d.demoComponent" />
        </js-panel>

        <nav aria-label="Adjacent components" class="pg-doc__pager">
          <div class="pg-doc__pager-prev">
            @if (adjacent().prev; as prev) {
              <js-nav-item
                size="sm"
                theme="light"
                [item]="{
                  label: prev.name,
                  subLabel: 'Previous component',
                  icon: 'chevron-left',
                  link: '/components/' + prev.slug
                }"
              />
            }
          </div>
          <div class="pg-doc__pager-next">
            @if (adjacent().next; as next) {
              <js-nav-item
                size="sm"
                theme="light"
                [item]="{
                  label: next.name,
                  subLabel: 'Next component',
                  arrow: true,
                  link: '/components/' + next.slug
                }"
              />
            }
          </div>
        </nav>
      </div>
    } @else {
      <pg-not-found-view />
    }
  `,
  styles: `
    .pg-doc {
      display: flex;
      flex-direction: column;
      gap: var(--site-section-gap);
    }

    .pg-doc__overview {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
      gap: var(--js-space-4);
    }

    .pg-doc__subhead {
      margin: 0;
      font-size: var(--js-font-size-sm);
      color: var(--js-color-text-muted);
    }

    .pg-doc__a11y {
      margin: 0;
      padding-inline-start: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: var(--js-space-2);
      font-size: var(--js-font-size-sm);
    }

    .pg-doc__related {
      margin-top: var(--js-space-4);
      padding-top: var(--js-space-4);
      border-top: 1px solid var(--js-color-divider);
      display: flex;
      flex-direction: column;
      gap: var(--js-space-2);
    }

    .pg-doc__pager {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--js-space-3);
    }

    .pg-doc__pager-next {
      margin-inline-start: auto;
    }
  `,
})
export class ComponentDocViewComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(JsToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly slug = signal(this.route.snapshot.paramMap.get("slug") || "");
  protected readonly doc = computed(() => getComponentDoc(this.slug()));
  protected readonly adjacent = computed(() => getAdjacentDocs(this.slug()));

  readonly subComponentLinks = [
    { label: "JsNavItemIcon", slug: "js-nav-item-icon" },
    { label: "JsNavItemLabels", slug: "js-nav-item-labels" },
    { label: "JsNavItemNotify", slug: "js-nav-item-notify" },
    { label: "JsNavItemTags", slug: "js-nav-item-tags" },
    { label: "JsNavItemActions", slug: "js-nav-item-actions" },
  ];

  protected readonly crumbs = computed<JsTitleBarCrumb[]>(() => {
    const d = this.doc();
    if (!d) return [];
    return [
      { label: "Playground", route: "/" },
      { label: d.categoryLabel, route: "/#directory" },
      { label: d.name },
    ];
  });

  protected readonly fullSnippet = computed(() => {
    const d = this.doc();
    if (!d) return "";
    return `${d.importSnippet}\n\n${d.usageSnippet}`;
  });

  protected readonly headerButtons = computed<JsNavItemData[]>(() => [
    { label: "All-in-One Playground", icon: "table-cells", theme: "light", link: "/" },
    {
      label: "Copy Usage",
      icon: "check",
      theme: "blue",
      button: "button",
      onClick: () => void this.copySnippet(),
    },
  ]);

  constructor() {
    const sub = this.route.paramMap.subscribe((params) => {
      this.slug.set(params.get("slug") || "");
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  private async copySnippet(): Promise<void> {
    const snippet = this.fullSnippet();
    const d = this.doc();
    if (!snippet || !d) return;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(snippet);
      }
      this.toast.success(`Copied ${d.name} snippet.`, { title: "Copied" });
    } catch {
      this.toast.info("Select and copy the code snippet below.", { title: "Clipboard" });
    }
  }
}
