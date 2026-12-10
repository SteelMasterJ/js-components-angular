import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { JsTitleBar } from "../components/title-bar/title-bar.component";
import { JsPanelNav } from "../components/panel-nav/panel-nav.component";

// ---- WCAG contrast helpers -------------------------------------------------
const channel = (v: number) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string) => {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const tokensCss = readFileSync(
  join(process.cwd(), "projects/js-components-angular/src/styles/tokens.css"),
  "utf8",
);
const tokens: Record<string, string> = Object.fromEntries(
  [...tokensCss.matchAll(/--(js-color-[\w-]+):\s*(#[0-9a-fA-F]{6})\b/g)].map((m) => [
    m[1],
    m[2],
  ]),
);

describe("a11y guard: design-token contrast (WCAG 2 AA 4.5:1)", () => {
  const pairs: [string, string][] = [
    ["js-color-text", "js-color-surface"],
    ["js-color-text", "js-color-surface-alt"],
    ["js-color-text", "js-color-surface-hover"],
    ["js-color-text-muted", "js-color-surface"],
    ["js-color-text-muted", "js-color-surface-alt"],
    ["js-color-text-inverse", "js-color-surface-dark"],
    ["js-color-text-inverse", "js-color-surface-dark-hover"],
    ["js-color-text-inverse-muted", "js-color-surface-dark"],
    ["js-color-primary-text", "js-color-primary"],
    ["js-color-primary-text", "js-color-primary-hover"],
    ["js-color-primary", "js-color-surface"],
    ["js-color-text-inverse", "js-color-success"],
    ["js-color-text-inverse", "js-color-danger"],
    ["js-color-text-inverse", "js-color-orange"],
    ["js-color-text-inverse", "js-color-purple"],
    ["js-color-warning-text", "js-color-warning"],
    ["js-color-info-text", "js-color-info-soft"],
    ["js-color-success-text", "js-color-success-soft"],
    ["js-color-danger-text", "js-color-danger-soft"],
    ["js-color-warning-text-strong", "js-color-warning-soft"],
    ["js-color-info-dark-text", "js-color-info-dark-bg"],
    ["js-color-success-dark-text", "js-color-success-dark-bg"],
    ["js-color-danger-dark-text", "js-color-danger-dark-bg"],
    ["js-color-warning-dark-text", "js-color-warning-dark-bg"],
    ["js-color-disabled-text", "js-color-disabled-bg"],
  ];
  for (const [fg, bg] of pairs) {
    it(`${fg} on ${bg}`, () => {
      expect(tokens[fg]).toBeTruthy();
      expect(tokens[bg]).toBeTruthy();
      expect(ratio(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(4.5);
    });
  }
});

describe("a11y guard: light-on-light playground demo", () => {
  it('never places theme="light-text" items inside a js-panel [js-sub-actions] slot', () => {
    const src = readFileSync(
      join(
        process.cwd(),
        "projects/playground/src/app/components/demos/demo-js-panel.component.ts",
      ),
      "utf8",
    );
    const blocks = src.match(/<div js-sub-actions[\s\S]*?<\/div>/g) ?? [];
    expect(blocks.length).toBeGreaterThan(0);
    expect(blocks.some((b) => b.includes('theme="light-text"'))).toBe(false);
  });
});

@Component({
  standalone: true,
  imports: [JsTitleBar, JsPanelNav],
  template: `
    <js-title-bar title="Alpha" [buttons]="buttons" />
    <js-title-bar title="Beta" [buttons]="buttons" />
    <js-title-bar title="Gamma" actionsLabel="Custom actions" [buttons]="buttons" />
    <js-panel-nav ariaLabel="First list" [items]="buttons" [search]="true" [searchMinCount]="1" />
    <js-panel-nav ariaLabel="Second list" [items]="buttons" [search]="true" [searchMinCount]="1" />
  `,
})
class LandmarkHost {
  buttons = [1, 2, 3].map((n) => ({ label: `Item ${n}`, button: "button" as const }));
}

describe("a11y guard: unique landmarks", () => {
  it("gives every nav / search landmark a unique accessible name", () => {
    const fixture = TestBed.createComponent(LandmarkHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const landmarks = [...el.querySelectorAll('nav, [role="search"]')].map(
      (n) => `${n.getAttribute("role") ?? n.tagName.toLowerCase()}:${n.getAttribute("aria-label")}`,
    );
    expect(landmarks.length).toBeGreaterThan(4);
    expect(landmarks.some((l) => l.endsWith(":null"))).toBe(false);
    expect(new Set(landmarks).size).toBe(landmarks.length);
    expect(landmarks).toContain("nav:Custom actions");
  });
});
