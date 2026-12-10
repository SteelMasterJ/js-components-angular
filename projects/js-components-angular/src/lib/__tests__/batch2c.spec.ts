import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { provideRouter, Router } from "@angular/router";
import { vi } from "vitest";
import { JsPanel } from "../components/panel/panel.component";
import { JsPanelNav } from "../components/panel-nav/panel-nav.component";
import { JsTitleBar } from "../components/title-bar/title-bar.component";
import { JsTable } from "../components/table/table.component";
import type { JsTableCellClickEvent } from "../types";

@Component({
  standalone: true,
  imports: [JsPanel, JsPanelNav],
  template: `
    <js-panel as="article" [headingLevel]="3" title="Projects" height="md" [span]="2">
      <svg js-icon class="custom-panel-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /></svg>
      <js-panel-nav
        [items]="items()"
        [search]="true"
        [grouped]="true"
        groupBy="category"
        [groupLabelShowCount]="true"
        [itemsLimit]="3"
      />
      <div js-footer>Custom Footer</div>
    </js-panel>
  `,
})
class PanelWithNavHost {
  items = signal([
    { label: "Alpha", category: "Core", button: "button" as const },
    { label: "Beta", category: "Core", button: "button" as const },
    { label: "Gamma", category: "Extra", button: "button" as const },
    { label: "Delta", category: "Extra", button: "button" as const },
  ]);
}

@Component({
  standalone: true,
  imports: [JsTable],
  template: `
    <js-table
      caption="Team Members"
      [rows]="rows"
      [headerColCount]="1"
      [leftColSticky]="true"
      [striped]="true"
      (cellClick)="clicked = $event"
    />
  `,
})
class TableHost {
  rows = [
    ["Name", "Role", "Action"],
    ["Ada", "Engineer", { label: "View", button: true }],
    ["Grace", "Architect", { label: "Docs", linkExt: "https://example.com" }],
  ];
  clicked: JsTableCellClickEvent | null = null;
}

describe("Batch 2C: JsPanel & JsPanelNav", () => {
  it("renders semantic article, heading level, host grid-column span, scrollable region, and footer", () => {
    const fixture = TestBed.createComponent(PanelWithNavHost);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector("js-panel") as HTMLElement;
    expect(hostEl.style.getPropertyValue("--js-panel-span")).toBe("span 2");

    const article = fixture.nativeElement.querySelector("article.js-panel");
    expect(article).toBeTruthy();
    expect(article.querySelector("h3.js-panel__heading")?.textContent?.trim()).toBe("Projects");

    const scrollRegion = article.querySelector('.js-panel__content[role="region"]');
    expect(scrollRegion?.getAttribute("tabindex")).toBe("0");
    expect(article.querySelector("footer.js-panel__footer")?.textContent).toContain("Custom Footer");
    expect(article.querySelector(".custom-panel-icon")).toBeTruthy();
  });

  it("filters items with live <output> count, supports Load All limit, and groups with counts", () => {
    const fixture = TestBed.createComponent(PanelWithNavHost);
    fixture.detectChanges();

    // Initially limited to 3 items
    expect(fixture.nativeElement.querySelectorAll(".js-panel-nav__items js-nav-item").length).toBe(3);

    // Click Load All
    const loadAllBtn = fixture.nativeElement.querySelector(".js-panel-nav__limited button");
    loadAllBtn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll(".js-panel-nav__items js-nav-item").length).toBe(4);
    expect(fixture.nativeElement.textContent).toContain("Core (2)");

    // Open search and filter
    fixture.nativeElement.querySelector(".js-panel-nav__search-trigger").click();
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector("input.js-panel-nav__search-input") as HTMLInputElement;
    input.value = "Delta";
    input.dispatchEvent(new Event("input"));
    fixture.detectChanges();

    const output = fixture.nativeElement.querySelector("output.js-panel-nav__search-count");
    expect(output?.textContent?.trim()).toBe("1 items found");
    expect(fixture.nativeElement.querySelectorAll(".js-panel-nav__items js-nav-item").length).toBe(1);
  });

  it("places centered circle primaryAction inside content-wrap with centered-action class", () => {
    const fixture = TestBed.createComponent(JsPanel);
    fixture.componentRef.setInput("title", "Hero");
    fixture.componentRef.setInput("primaryAction", { label: "Explore", circle: true, button: "button" });
    fixture.componentRef.setInput("caption", { label: "Cap" });
    fixture.detectChanges();

    const panel = fixture.nativeElement.querySelector(".js-panel");
    expect(panel?.classList.contains("js-panel--centered-action")).toBe(true);
    const contentWrap = panel.querySelector(".js-panel__content-wrap");
    expect(contentWrap?.querySelector(".js-panel__action.js-panel__action--centered")).toBeTruthy();
    expect(panel.querySelector(".js-panel__title")).toBeTruthy();
    expect(panel.querySelector(".js-panel__caption")).toBeTruthy();
  });
});

describe("Batch 2C: JsTitleBar", () => {
  it("renders semantic header, breadcrumb nav with aria-current=page, heading, and Router click", () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, "navigateByUrl").mockResolvedValue(true);

    const fixture = TestBed.createComponent(JsTitleBar);
    fixture.componentRef.setInput("headingLevel", 2);
    fixture.componentRef.setInput("title", "Analytics");
    fixture.componentRef.setInput("subTitle", "Q4 Metrics");
    fixture.componentRef.setInput("bannerLabel", "Beta release");
    fixture.componentRef.setInput("crumbs", [
      { label: "Home", route: "/" },
      { label: "Analytics" },
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector("header.js-title-bar")).toBeTruthy();
    expect(fixture.nativeElement.querySelector("h2.js-title-bar__heading")?.textContent).toContain("Analytics");
    expect(fixture.nativeElement.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe("Analytics");
    expect(fixture.nativeElement.querySelector(".js-title-bar__banner-label")?.textContent).toBe("Beta release");

    const crumbLink = fixture.nativeElement.querySelector("a.js-title-bar__crumb-link");
    crumbLink.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
    expect(navSpy).toHaveBeenCalledWith("/");
  });

  it("renders dropdown title switcher with both leading icon and chevron-down action SVG", () => {
    const fixture = TestBed.createComponent(JsTitleBar);
    fixture.componentRef.setInput("title", "Workspace Alpha");
    fixture.componentRef.setInput("icon", "table-cells");
    fixture.componentRef.setInput("drop", [
      { label: "Workspace Alpha", active: true },
      { label: "Workspace Beta" },
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector("js-nav-item-icon js-icon svg path")).toBeTruthy();
    expect(fixture.nativeElement.querySelector("js-nav-item-actions js-icon svg path")).toBeTruthy();
  });
});

describe("Batch 2C: JsTable", () => {
  it("renders semantic caption, th[scope=col|row], sticky column, interactive button cell, and external link", () => {
    const fixture = TestBed.createComponent(TableHost);
    fixture.detectChanges();

    const table = fixture.nativeElement.querySelector("table.js-table__el");
    expect(table.querySelector("caption")?.textContent?.trim()).toBe("Team Members");
    expect(table.querySelectorAll('thead th[scope="col"]').length).toBe(3);
    expect(table.querySelectorAll('tbody th[scope="row"]').length).toBe(2);
    expect(table.querySelector(".js-table__sticky-left")).toBeTruthy();

    const btn = table.querySelector("tbody button.js-table__cell--interactive");
    btn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.clicked?.cell.label).toBe("View");
    expect(fixture.componentInstance.clicked?.rowIndex).toBe(0);
    expect(fixture.componentInstance.clicked?.colIndex).toBe(2);

    const ext = table.querySelector("tbody a.js-table__cell--interactive");
    expect(ext?.getAttribute("target")).toBe("_blank");
    expect(ext?.getAttribute("rel")).toBe("noopener noreferrer");
  });
});
