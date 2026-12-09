import { Component, DestroyRef, computed, inject, signal } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { filter } from "rxjs";
import {
  JsDrop,
  JsIcon,
  JsNavItem,
  type JsNavItemData,
} from "@steelmasterj/js-components-angular";
import { getComponentsByCategory } from "../data/component-registry";

@Component({
  selector: "pg-site-header",
  standalone: true,
  imports: [JsDrop, JsIcon, JsNavItem],
  template: `
    <header class="site-header">
      <div class="site-container site-header__inner">
        <div class="site-header__brand">
          <js-nav-item [item]="brandItem()" theme="blue" size="sm">
            <js-icon js-icon>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 2l8 4.5v11L12 22l-8-4.5v-11L12 2zm0 2.3L6 7.7v8.6l6 3.4 6-3.4V7.7l-6-3.4z"
                />
              </svg>
            </js-icon>
          </js-nav-item>
        </div>

        <nav aria-label="Component documentation navigation" class="site-nav-desktop">
          <ul class="site-nav-list">
            <li>
              <js-nav-item
                [item]="playgroundNavItem"
                [active]="currentPath() === '/'"
                theme="light"
                size="sm"
              />
            </li>
            @for (cat of desktopCategories(); track cat.id) {
              <li>
                <js-nav-item
                  [item]="cat.item"
                  [active]="cat.active"
                  theme="light"
                  size="sm"
                  dropTheme="light"
                  dropSize="md"
                  [dropRight]="cat.id === 'forms' || cat.id === 'layout'"
                />
              </li>
            }
          </ul>
        </nav>

        <nav aria-label="Mobile component navigation" class="site-nav-mobile">
          <js-drop
            triggerLabel="Components"
            triggerIcon="list-ul"
            [tabs]="true"
            [right]="true"
            size="md"
            theme="light"
            ariaLabel="All components menu"
            [items]="mobileTabItems()"
          />
        </nav>
      </div>
    </header>
  `,
  styles: `
    .site-header {
      position: sticky;
      top: 0;
      z-index: var(--js-z-sticky);
      background: var(--js-color-surface);
      border-bottom: 1px solid var(--js-color-border);
      box-shadow: var(--js-shadow-sm);
    }

    .site-header__inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--js-space-3);
      min-height: var(--site-header-height);
      padding-block: var(--js-space-2);
    }

    .site-header__brand {
      flex-shrink: 0;
    }

    .site-nav-desktop {
      display: none;
    }

    .site-nav-list {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--js-space-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .site-nav-mobile {
      display: flex;
      align-items: center;
    }

    @media (min-width: 60rem) {
      .site-nav-desktop {
        display: block;
      }

      .site-nav-mobile {
        display: none;
      }
    }
  `,
})
export class SiteHeaderComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly categories = getComponentsByCategory();

  protected readonly currentPath = signal(this.router.url.split(/[?#]/)[0] || "/");

  protected readonly currentSlug = computed(() => {
    const match = this.currentPath().match(/^\/components\/([^/]+)/);
    return match ? match[1] : "";
  });

  protected readonly playgroundNavItem: JsNavItemData = {
    label: "Playground",
    icon: "table-cells",
    link: "/",
  };

  protected readonly brandItem = computed<JsNavItemData>(() => ({
    label: "js-components-angular",
    link: "/",
    active: this.currentPath() === "/",
  }));

  protected readonly desktopCategories = computed(() =>
    this.categories.map((cat) => ({
      id: cat.id,
      active: cat.items.some((doc) => doc.slug === this.currentSlug()),
      item: {
        label: cat.label,
        items: this.buildCategoryDropdownItems(cat),
      } as JsNavItemData,
    }))
  );

  protected readonly mobileTabItems = computed<JsNavItemData[]>(() =>
    this.categories.map((cat, idx) => {
      const entries = this.buildCategoryDropdownItems(cat);
      const items: JsNavItemData[] =
        idx === 0
          ? [
              {
                label: "All-in-One Playground",
                subLabel: "Home showcase & component directory",
                icon: "table-cells",
                link: "/",
                active: this.currentPath() === "/",
              },
              { divider: true },
              ...entries,
            ]
          : entries;
      return {
        id: cat.id,
        label: cat.shortLabel,
        items,
      };
    })
  );

  constructor() {
    const sub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.currentPath.set(e.urlAfterRedirects.split(/[?#]/)[0] || "/");
      });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  private buildCategoryDropdownItems(
    cat: ReturnType<typeof getComponentsByCategory>[number]
  ): JsNavItemData[] {
    const slug = this.currentSlug();
    if (cat.id !== "navigation") {
      return [
        { header: true, label: cat.label },
        ...cat.items.map((doc) => ({
          label: doc.name,
          subLabel: doc.summary,
          icon: doc.icon,
          link: `/components/${doc.slug}`,
          active: slug === doc.slug,
        })),
      ];
    }

    const primary = cat.items.filter((d) => !d.slug.startsWith("js-nav-item-"));
    const subs = cat.items.filter((d) => d.slug.startsWith("js-nav-item-"));

    return [
      { header: true, label: "Core Navigation" },
      ...primary.map((doc) => ({
        label: doc.name,
        subLabel: doc.summary,
        icon: doc.icon,
        link: `/components/${doc.slug}`,
        active: slug === doc.slug,
      })),
      { divider: true },
      { header: true, label: "NavItem Sub-Components" },
      ...subs.map((doc) => ({
        label: doc.name,
        subLabel: doc.summary,
        icon: doc.icon,
        link: `/components/${doc.slug}`,
        active: slug === doc.slug,
      })),
    ];
  }
}
