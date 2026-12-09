import { TestBed } from "@angular/core/testing";
import { provideRouter, Router } from "@angular/router";
import { vi } from "vitest";
import { JS_COMPONENTS } from "@steelmasterj/js-components-angular";
import { AppComponent } from "./app";
import { routes } from "./app.routes";
import { COMPONENT_CATEGORIES, COMPONENT_DOCS } from "./data/component-registry";

describe("Living Documentation Registry", () => {
  it("documents all 25 exported components with unique slugs, categories, and API entries", () => {
    expect(COMPONENT_DOCS.length).toBe(JS_COMPONENTS.length);
    expect(COMPONENT_DOCS.length).toBe(25);

    const slugs = new Set(COMPONENT_DOCS.map((d) => d.slug));
    expect(slugs.size).toBe(25);

    const validCategories = new Set(COMPONENT_CATEGORIES.map((c) => c.id));
    for (const doc of COMPONENT_DOCS) {
      expect(validCategories.has(doc.category)).toBe(true);
      expect(doc.selector.startsWith("js-")).toBe(true);
      expect(doc.summary.length).toBeGreaterThan(10);
      expect(doc.accessibilityNotes.length).toBeGreaterThan(0);
      expect(doc.inputs.length).toBeGreaterThan(0);
    }
  });
});

describe("Playground Living Docs App, Landmarks & Routing", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
  });

  it("renders landmarks, skip link, desktop category navbar, and mobile component menu", async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(AppComponent);
    await router.navigateByUrl("/");
    fixture.detectChanges();
    await fixture.whenStable();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector("a.skip-link")?.getAttribute("href")).toBe("#main-content");
    expect(el.querySelector("header.site-header")).toBeTruthy();
    expect(el.querySelector("main#main-content")).toBeTruthy();
    expect(el.querySelector("footer.site-footer")).toBeTruthy();
    expect(el.querySelector(".site-nav-desktop")).toBeTruthy();
    expect(el.querySelector(".site-nav-mobile")).toBeTruthy();
    expect(el.textContent).toContain("Component Directory (All 25 Exports)");
  });

  it("navigates to and renders every one of the 25 component pages with zero console errors", async () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(AppComponent);

    for (const doc of COMPONENT_DOCS) {
      await router.navigateByUrl(`/components/${doc.slug}`);
      fixture.detectChanges();
      await fixture.whenStable();

      const h1 = fixture.nativeElement.querySelector("h1");
      expect(h1?.textContent).toContain(doc.name);
      expect(fixture.nativeElement.textContent).toContain("Variations Suite");
    }

    expect(errSpy).not.toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it("renders NotFoundView for unknown component slugs", async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(AppComponent);

    await router.navigateByUrl("/components/does-not-exist");
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain("Component Not Found");
  });

  it("renders all 10 JsNavItem variation cards, built-in icons, action icons, and all 20 theme buttons", async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(AppComponent);

    await router.navigateByUrl("/components/js-nav-item");
    fixture.detectChanges();
    await fixture.whenStable();

    const demo = fixture.nativeElement.querySelector("pg-demo-js-nav-item") as HTMLElement;
    expect(demo).toBeTruthy();
    expect(demo.querySelectorAll(".pg-card").length).toBe(10);
    expect(demo.querySelectorAll("js-nav-item-icon js-icon svg path").length).toBeGreaterThan(10);
    expect(demo.querySelectorAll("js-nav-item-actions js-icon svg path").length).toBeGreaterThan(5);

    const themeCard = Array.from(demo.querySelectorAll(".pg-card")).find((c) =>
      c.textContent?.includes("Color Themes")
    )!;
    expect(themeCard.querySelectorAll("js-nav-item").length).toBe(20);
  });

  it("renders all 3 JsBtnSplit cards with dropdown arrow SVGs and interactive Day/Week/Month selection", async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(AppComponent);

    await router.navigateByUrl("/components/js-btn-split");
    fixture.detectChanges();
    await fixture.whenStable();

    const demo = fixture.nativeElement.querySelector("pg-demo-js-btn-split") as HTMLElement;
    expect(demo).toBeTruthy();
    expect(demo.querySelectorAll(".pg-card").length).toBe(3);
    expect(demo.querySelectorAll("js-nav-item-actions js-icon svg path").length).toBeGreaterThanOrEqual(4);

    const weekBtn = Array.from(
      demo.querySelectorAll("button.js-nav-item__trigger") as NodeListOf<HTMLButtonElement>
    ).find((b) => b.textContent?.trim() === "Week")!;
    expect(weekBtn).toBeTruthy();

    weekBtn.click();
    fixture.detectChanges();

    expect(weekBtn.classList.contains("js-nav-item__trigger--active")).toBe(true);
    expect(demo.querySelector(".pg-hint")?.textContent).toContain("Week");
  });
});
