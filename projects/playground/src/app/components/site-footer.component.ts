import { Component } from "@angular/core";
import { JsNavItem } from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-site-footer",
  standalone: true,
  imports: [JsNavItem],
  template: `
    <footer class="site-footer">
      <div class="site-container site-footer__inner">
        <div class="site-footer__meta">
          <strong>&#64;steelmasterj/js-components-angular v0.1.0</strong>
          <span>
            Angular 21 standalone signal library &bull; Pure vanilla CSS &bull;
            WCAG 2.1 AA accessible &bull; 320px+ responsive
          </span>
        </div>
        <nav aria-label="Footer navigation" class="site-footer__links">
          <js-nav-item
            size="xs"
            theme="light"
            [item]="{ label: 'All-in-One Playground', icon: 'table-cells', link: '/' }"
          />
          <js-nav-item
            size="xs"
            theme="light"
            [item]="{
              label: 'GitHub Repository',
              linkExt: 'https://github.com/SteelMasterJ/js-components-angular'
            }"
          />
        </nav>
      </div>
    </footer>
  `,
  styles: `
    .site-footer {
      border-top: 1px solid var(--js-color-border);
      background: var(--js-color-surface);
      padding-block: var(--js-space-5);
    }

    .site-footer__inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--js-space-4);
    }

    .site-footer__meta {
      display: flex;
      flex-direction: column;
      gap: var(--js-space-1);
      font-size: var(--js-font-size-sm);
      color: var(--js-color-text-muted);
    }

    .site-footer__meta strong {
      color: var(--js-color-text);
    }

    .site-footer__links {
      display: flex;
      flex-wrap: wrap;
      gap: var(--js-space-2);
    }
  `,
})
export class SiteFooterComponent {}
