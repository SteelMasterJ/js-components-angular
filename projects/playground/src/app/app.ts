import { DOCUMENT, isPlatformBrowser } from "@angular/common";
import { Component, DestroyRef, PLATFORM_ID, inject } from "@angular/core";
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";
import { filter } from "rxjs";
import { JsToast } from "@steelmasterj/js-components-angular";
import { SiteFooterComponent } from "./components/site-footer.component";
import { SiteHeaderComponent } from "./components/site-header.component";
import { getComponentDoc } from "./data/component-registry";
import { ToastConfigService } from "./services/toast-config.service";

const DEFAULT_TITLE = "js-components-angular — Living Documentation & Playground";
const DEFAULT_DESCRIPTION =
  "Interactive living documentation and playground for @steelmasterj/js-components-angular: 25 WCAG 2.1 AA accessible Angular standalone components.";

@Component({
  selector: "pg-root",
  standalone: true,
  imports: [RouterOutlet, SiteHeaderComponent, SiteFooterComponent, JsToast],
  template: `
    <div class="site-shell">
      <a class="skip-link" href="#main-content">Skip to main content</a>
      <pg-site-header />
      <main id="main-content" class="site-main" tabindex="-1">
        <router-outlet />
      </main>
      <pg-site-footer />
      <js-toast [position]="toastConfig.position()" />
    </div>
  `,
})
export class AppComponent {
  readonly toastConfig = inject(ToastConfigService);
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    const sub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((event) => {
        if (!isPlatformBrowser(this.platformId)) return;
        const path = event.urlAfterRedirects.split(/[?#]/)[0] || "/";
        const match = path.match(/^\/components\/([^/]+)/);
        const desc = this.doc.querySelector('meta[name="description"]');

        if (match) {
          const entry = getComponentDoc(match[1]);
          if (entry) {
            this.doc.title = `${entry.name} | @steelmasterj/js-components-angular`;
            desc?.setAttribute("content", entry.summary);
          } else {
            this.doc.title = "Component Not Found | @steelmasterj/js-components-angular";
          }
        } else if (path === "/") {
          this.doc.title = DEFAULT_TITLE;
          desc?.setAttribute("content", DEFAULT_DESCRIPTION);
        }

        if (event.id > 1 && typeof requestAnimationFrame === "function") {
          requestAnimationFrame(() => {
            const main = this.doc.getElementById("main-content");
            main?.focus({ preventScroll: true });
          });
        }
      });

    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }
}
