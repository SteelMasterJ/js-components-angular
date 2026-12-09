import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { createUid } from "../utils/uid";
import { escapeHtml, isSafeUrl } from "../utils/sanitize";
import { findInObject, pluralize } from "../utils/search";
import { resolveLinkTag } from "../utils/router";
import { JsToastService } from "../services/js-toast.service";
import { JsPortalDirective } from "../directives/js-portal.directive";
import { JsIcon } from "../components/icon/icon.component";

@Component({
  standalone: true,
  imports: [JsIcon],
  template: `
    <js-icon label="Custom star">
      <svg data-test="custom"><circle cx="12" cy="12" r="10" /></svg>
    </js-icon>
  `,
})
class CustomIconHost {}

@Component({
  standalone: true,
  imports: [JsPortalDirective],
  template: `
    <div id="origin">
      <div class="portaled-box" [jsPortal]="'body'" [jsPortalDisabled]="disabled()">
        Portal content
      </div>
    </div>
  `,
})
class PortalHost {
  disabled = signal(false);
}

describe("Phase 1 Foundation Utilities", () => {
  it("generates unique deterministic IDs", () => {
    const a = createUid("js-in");
    const b = createUid("js-in");
    expect(a).not.toBe(b);
    expect(a.startsWith("js-in-")).toBe(true);
  });

  it("escapes HTML and rejects unsafe URLs", () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;"
    );
    expect(isSafeUrl("https://example.com")).toBe(true);
    expect(isSafeUrl("/relative/path")).toBe(true);
    expect(isSafeUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeUrl("data:text/html,<script>")).toBe(false);
  });

  it("searches nested objects and pluralizes counts", () => {
    const item = { label: "Dashboard", subLabel: "Overview" };
    expect(findInObject(item, "over", ["label", "subLabel"])).toBe(true);
    expect(findInObject(item, "missing", ["label", "subLabel"])).toBe(false);
    expect(pluralize(1, "result")).toBe("1 result");
    expect(pluralize(3, "result")).toBe("3 results");
  });

  it("resolves link tags safely", () => {
    expect(resolveLinkTag({ to: "/home" })).toBe("a");
    expect(resolveLinkTag({ href: "https://example.com" })).toBe("a");
    expect(resolveLinkTag({ isButton: true })).toBe("button");
    expect(resolveLinkTag({ hasDropdown: true, to: "/home" })).toBe("button");
  });
});

describe("JsToastService", () => {
  it("adds, dismisses, and clears toasts via signals", () => {
    const svc = TestBed.inject(JsToastService);
    const id1 = svc.success("Saved!");
    const id2 = svc.danger("Failed", { title: "Error" });

    expect(svc.items().length).toBe(2);
    expect(svc.items()[0].type).toBe("success");
    expect(svc.items()[1].title).toBe("Error");

    svc.dismiss(id1);
    expect(svc.items().map((i) => i.id)).toEqual([id2]);

    svc.clear();
    expect(svc.items()).toEqual([]);
  });
});

describe("JsPortalDirective", () => {
  it("mounts to body, restores when disabled, and cleans up on destroy", () => {
    const fixture = TestBed.createComponent(PortalHost);
    fixture.detectChanges();
    TestBed.flushEffects();

    const portaled = document.body.querySelector(".portaled-box");
    expect(portaled).toBeTruthy();
    expect(portaled?.parentElement).toBe(document.body);

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    TestBed.flushEffects();

    const origin = fixture.nativeElement.querySelector("#origin");
    expect(origin.querySelector(".portaled-box")).toBeTruthy();

    fixture.componentInstance.disabled.set(false);
    fixture.detectChanges();
    TestBed.flushEffects();
    expect(document.body.querySelector(".portaled-box")).toBeTruthy();

    fixture.destroy();
    expect(document.body.querySelector(".portaled-box")).toBeNull();
  });
});

describe("JsIcon", () => {
  it("renders built-in SVG icons without FontAwesome", () => {
    const fixture = TestBed.createComponent(JsIcon);
    fixture.componentRef.setInput("name", "search");
    fixture.detectChanges();

    const span = fixture.nativeElement.querySelector(".js-icon");
    expect(span.querySelector("svg path")).toBeTruthy();
    expect(span.getAttribute("aria-hidden")).toBe("true");
  });

  it("renders projected custom SVGs with accessible label when provided", () => {
    const fixture = TestBed.createComponent(CustomIconHost);
    fixture.detectChanges();

    const span = fixture.nativeElement.querySelector(".js-icon");
    expect(span.querySelector('[data-test="custom"]')).toBeTruthy();
    expect(span.getAttribute("role")).toBe("img");
    expect(span.getAttribute("aria-label")).toBe("Custom star");
  });
});
