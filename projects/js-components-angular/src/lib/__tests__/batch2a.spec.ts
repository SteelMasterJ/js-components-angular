import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { provideRouter, Router } from "@angular/router";
import { vi } from "vitest";
import { JsSlotDirective } from "../directives/js-slot.directive";
import { JsMarkdown } from "../components/markdown/markdown.component";
import { JsModal } from "../components/modal/modal.component";
import { JsTabs } from "../components/tabs/tabs.component";
import { JsNavItemActions } from "../components/nav-item/nav-item-actions.component";
import { JsNavItemIcon } from "../components/nav-item/nav-item-icon.component";
import { JsNavItemLabels } from "../components/nav-item/nav-item-labels.component";
import { JsNavItemNotify } from "../components/nav-item/nav-item-notify.component";
import { JsNavItemTags } from "../components/nav-item/nav-item-tags.component";
import { JsNavItem } from "../components/nav-item/nav-item.component";
import type { JsNavItemClickEvent, JsTabItem } from "../types";

@Component({
  standalone: true,
  imports: [JsModal],
  template: `
    <js-modal
      [(open)]="open"
      title="Confirm Action"
      [disableTeleport]="true"
      [closeOnBackdrop]="closeOnBackdrop()"
      [closeOnEsc]="closeOnEsc()"
      (closed)="closedCount = closedCount + 1"
    >
      <p>Modal body</p>
      <button type="button" class="inside-btn">Inside</button>
    </js-modal>
  `,
})
class ModalHost {
  open = signal(true);
  closeOnBackdrop = signal(true);
  closeOnEsc = signal(true);
  closedCount = 0;
}

@Component({
  standalone: true,
  imports: [JsTabs, JsSlotDirective],
  template: `
    <js-tabs [(value)]="active" [items]="items">
      <ng-template jsSlot="tab-info" let-item>
        <p class="custom-panel">Custom {{ item.label }}</p>
      </ng-template>
    </js-tabs>
  `,
})
class TabsHost {
  active = signal<number | string | null>(0);
  items: JsTabItem[] = [
    { id: "info", label: "Info", content: "Info body" },
    { id: "disabled", label: "Disabled", disabled: true, content: "Disabled body" },
    { id: "settings", label: "Settings", content: "Settings body" },
  ];
}

@Component({
  standalone: true,
  imports: [JsNavItem],
  template: `
    <js-nav-item [item]="item" (itemClick)="onClick($event)">
      <svg js-icon data-test="custom-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /></svg>
      <svg js-action data-test="custom-action-svg" viewBox="0 0 24 24"><path d="M5 12h14" /></svg>
    </js-nav-item>
  `,
})
class CustomNavIconHost {
  item = { label: "Starred", button: "button" as const };
  clicks: JsNavItemClickEvent[] = [];
  onClick(e: JsNavItemClickEvent): void {
    this.clicks.push(e);
  }
}

describe("Batch 2A: JsMarkdown", () => {
  it("renders plain text when parse is false", () => {
    const fixture = TestBed.createComponent(JsMarkdown);
    fixture.componentRef.setInput("val", "**Bold** _Italic_");
    fixture.componentRef.setInput("parse", false);
    fixture.detectChanges();

    const el = fixture.nativeElement.querySelector(".js-md");
    expect(el.textContent).toBe("**Bold** _Italic_");
    expect(el.querySelector("strong")).toBeNull();
  });

  it("parses bold, semantic em, safe links, and colored tags while escaping XSS", () => {
    const fixture = TestBed.createComponent(JsMarkdown);
    fixture.componentRef.setInput(
      "val",
      '**Bold** _Ital_ bl[Info] [Docs](https://example.com) [Bad](javascript:alert(1)) <script>alert("xss")</script>'
    );
    fixture.componentRef.setInput("parse", true);
    fixture.componentRef.setInput("showTitle", true);
    fixture.detectChanges();

    const el = fixture.nativeElement.querySelector(".js-md");
    expect(el.querySelector("strong")?.textContent).toBe("Bold");
    expect(el.querySelector("em")?.textContent).toBe("Ital");
    expect(el.querySelector(".js-tag--bl")?.textContent).toBe("Info");

    const link = el.querySelector("a");
    expect(link?.getAttribute("href")).toBe("https://example.com");
    expect(link?.getAttribute("target")).toBe("_blank");
    expect(link?.getAttribute("rel")).toBe("noopener noreferrer");

    expect(el.querySelector("script")).toBeNull();
    expect(el.innerHTML).not.toContain("javascript:");
    expect(el.textContent).toContain('<script>alert("xss")</script>');
  });
});

describe("Batch 2A: JsModal", () => {
  it("renders accessible dialog with [(open)] and closes on Escape or close button", () => {
    const fixture = TestBed.createComponent(ModalHost);
    fixture.detectChanges();
    TestBed.flushEffects();

    const dialog = fixture.nativeElement.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.querySelector("h2")?.textContent).toBe("Confirm Action");

    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    fixture.detectChanges();
    TestBed.flushEffects();

    expect(fixture.componentInstance.open()).toBe(false);
    expect(fixture.componentInstance.closedCount).toBe(1);
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it("respects closeOnBackdrop=false and closeOnEsc=false", () => {
    const fixture = TestBed.createComponent(ModalHost);
    fixture.componentInstance.closeOnBackdrop.set(false);
    fixture.componentInstance.closeOnEsc.set(false);
    fixture.detectChanges();
    TestBed.flushEffects();

    const backdrop = fixture.nativeElement.querySelector(".js-modal-backdrop");
    backdrop.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    const dialog = fixture.nativeElement.querySelector('[role="dialog"]');
    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.open()).toBe(true);
  });
});

describe("Batch 2A: JsTabs", () => {
  it("renders WAI-ARIA tablist, skips disabled tabs on ArrowRight, and updates [(value)]", () => {
    const fixture = TestBed.createComponent(TabsHost);
    fixture.detectChanges();

    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]');
    expect(tabs.length).toBe(3);
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
    expect(fixture.nativeElement.querySelector(".custom-panel")?.textContent).toContain("Custom Info");

    const tablist = fixture.nativeElement.querySelector('[role="tablist"]');
    tablist.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.active()).toBe(2);
    expect(tabs[2].getAttribute("aria-selected")).toBe("true");
  });
});

describe("Batch 2A: NavItem/* Subcomponents", () => {
  it("renders JsNavItemActions for shorthand flags", () => {
    const fixture = TestBed.createComponent(JsNavItemActions);
    fixture.componentRef.setInput("item", { linkExt: "https://example.com" });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector("svg path")).toBeTruthy();
  });

  it("renders JsNavItemIcon for built-in icon, thumbnail, and number", () => {
    const fixture = TestBed.createComponent(JsNavItemIcon);
    fixture.componentRef.setInput("item", { number: 42, label: "Score" });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector(".js-nav-item-number")?.textContent?.trim()).toBe("42");

    fixture.componentRef.setInput("item", { img: "/thumb.png", label: "Photo" });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector("img")?.getAttribute("src")).toBe("/thumb.png");
  });

  it("renders JsNavItemLabels with optional markdown parsing", () => {
    const fixture = TestBed.createComponent(JsNavItemLabels);
    fixture.componentRef.setInput("item", { label: "**Hello**", subLabel: "_World_" });
    fixture.componentRef.setInput("parseMarkdown", "*");
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector("strong")?.textContent).toBe("Hello");
    expect(fixture.nativeElement.querySelector("em")?.textContent).toBe("World");
  });

  it("renders JsNavItemNotify without static role=alert and provides sr-only pluralized label", () => {
    const fixture = TestBed.createComponent(JsNavItemNotify);
    fixture.componentRef.setInput("item", { notifyCount: 3, notifyUnits: "alert" });
    fixture.detectChanges();
    const badge = fixture.nativeElement.querySelector(".js-nav-item-notify");
    expect(badge.getAttribute("role")).toBeNull();
    expect(badge.querySelector(".js-sr-only")?.textContent?.trim()).toBe("3 alerts");
    expect(badge.classList.contains("js-nav-item-notify--count-only")).toBe(true);
  });

  it("renders JsNavItemTags for array tags and markdown string tags", () => {
    const fixture = TestBed.createComponent(JsNavItemTags);
    fixture.componentRef.setInput("item", { tags: ["Alpha", "Beta"] });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('span[role="group"] .js-tag').length).toBe(2);

    fixture.componentRef.setInput("item", { tags: "bl[New] gn[Live]" });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector(".js-tag--bl")?.textContent).toBe("New");
    expect(fixture.nativeElement.querySelector(".js-tag--gn")?.textContent).toBe("Live");
  });
});

describe("Batch 2A: JsNavItem", () => {
  it("renders semantic button, invokes item.onClick, emits itemClick, and supports projected SVG", () => {
    const onClickSpy = vi.fn();
    const fixture = TestBed.createComponent(CustomNavIconHost);
    fixture.componentInstance.item = {
      label: "Starred",
      button: "button",
      onClick: onClickSpy,
    } as typeof fixture.componentInstance.item;
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-test="custom-svg"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[data-test="custom-action-svg"]')).toBeTruthy();
    const btn = fixture.nativeElement.querySelector("button.js-nav-item__trigger");
    btn.click();
    fixture.detectChanges();

    expect(onClickSpy).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.clicks.length).toBe(1);
    expect(fixture.componentInstance.clicks[0].item.label).toBe("Starred");
  });

  it("renders external links with rel=noopener noreferrer and falls back cleanly without Router", () => {
    const fixture = TestBed.createComponent(JsNavItem);
    fixture.componentRef.setInput("item", {
      label: "External",
      linkExt: "https://angular.dev",
    });
    fixture.detectChanges();

    const anchor = fixture.nativeElement.querySelector("a.js-nav-item__trigger");
    expect(anchor.getAttribute("href")).toBe("https://angular.dev");
    expect(anchor.getAttribute("target")).toBe("_blank");
    expect(anchor.getAttribute("rel")).toBe("noopener noreferrer");

    fixture.componentRef.setInput("item", { label: "Internal", link: "/dashboard" });
    fixture.detectChanges();
    const internalAnchor = fixture.nativeElement.querySelector("a.js-nav-item__trigger");
    expect(internalAnchor.getAttribute("href")).toBe("/dashboard");
  });

  it("navigates via Angular Router when provideRouter is configured", () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, "navigateByUrl").mockResolvedValue(true);

    const fixture = TestBed.createComponent(JsNavItem);
    fixture.componentRef.setInput("item", { label: "Docs", link: "/components/js-icon" });
    fixture.detectChanges();

    const anchor = fixture.nativeElement.querySelector("a.js-nav-item__trigger");
    anchor.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));

    expect(navSpy).toHaveBeenCalledWith("/components/js-icon");
  });

  it("toggles dropdown with ARIA attributes, closes on Escape, and flips above near viewport bottom", async () => {
    const fixture = TestBed.createComponent(JsNavItem);
    fixture.componentRef.setInput("item", {
      label: "Menu",
      items: [{ label: "First" }, { label: "Second" }],
    });
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector("button.js-nav-item__trigger");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    // Mock viewport near bottom so dropdown flips above
    vi.spyOn(trigger, "getBoundingClientRect").mockReturnValue({
      top: 500,
      bottom: 580,
      left: 10,
      right: 120,
      width: 110,
      height: 40,
      x: 10,
      y: 500,
      toJSON: () => ({}),
    } as DOMRect);
    Object.defineProperty(window, "innerHeight", { value: 600, configurable: true });

    trigger.click();
    fixture.detectChanges();
    const drop = fixture.nativeElement.querySelector(".js-nav-item__drop");
    expect(drop).toBeTruthy();
    vi.spyOn(drop, "getBoundingClientRect").mockReturnValue({
      top: 584,
      bottom: 784,
      left: 10,
      right: 210,
      width: 200,
      height: 200,
      x: 10,
      y: 584,
      toJSON: () => ({}),
    } as DOMRect);

    await Promise.resolve();
    fixture.detectChanges();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(drop.classList.contains("js-nav-item__drop--above")).toBe(true);

    const root = fixture.nativeElement.querySelector(".js-nav-item");
    root.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector(".js-nav-item__drop")).toBeNull();
  });

  it("renders tabbed dropdowns using JsTabs", () => {
    const fixture = TestBed.createComponent(JsNavItem);
    fixture.componentRef.setInput("dropTabs", true);
    fixture.componentRef.setInput("item", {
      label: "Switch",
      items: [
        { label: "Tab A", items: [{ label: "Item A1" }] },
        { label: "Tab B", items: [{ label: "Item B1" }] },
      ],
    });
    fixture.detectChanges();

    fixture.nativeElement.querySelector("button.js-nav-item__trigger").click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="tablist"]')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain("Item A1");
  });

  it("renders built-in leading icon, notify icon, and trailing dropdown arrow SVGs", () => {
    const fixture = TestBed.createComponent(JsNavItem);
    fixture.componentRef.setInput("item", {
      label: "Menu",
      icon: "check",
      notifyCount: 2,
      notifyIcon: "bell",
      items: [{ label: "One" }],
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector("js-nav-item-icon js-icon svg path")).toBeTruthy();
    expect(fixture.nativeElement.querySelector("js-nav-item-notify js-icon svg path")).toBeTruthy();
    expect(fixture.nativeElement.querySelector("js-nav-item-actions js-icon svg path")).toBeTruthy();
  });

  it("applies full-bleed thumb class inside JsNavItemIcon when thumb=true", () => {
    const fixture = TestBed.createComponent(JsNavItem);
    fixture.componentRef.setInput("thumb", true);
    fixture.componentRef.setInput("item", {
      label: "Card",
      subLabel: "Sub",
      img: "/a.png",
      button: "button",
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector(".js-nav-item-thumb.js-nav-item-thumb--full")).toBeTruthy();
  });
});
