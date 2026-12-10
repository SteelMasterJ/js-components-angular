import { describe, expect, it } from "vitest";
import * as PublicApi from "../../public-api";
import pkg from "../../../package.json";

const EXPECTED_COMPONENTS = [
  "JsIcon",
  "JsMarkdown",
  "JsModal",
  "JsTabs",
  "JsNavItem",
  "JsNavItemActions",
  "JsNavItemIcon",
  "JsNavItemLabels",
  "JsNavItemNotify",
  "JsNavItemTags",
  "JsPanelNavItem",
  "JsBtnSplit",
  "JsNavList",
  "JsDrop",
  "JsPanel",
  "JsAccordion",
  "JsPanelNav",
  "JsTitleBar",
  "JsTable",
  "JsInput",
  "JsInputCheckbox",
  "JsInputRadio",
  "JsForm",
  "JsAlert",
  "JsToast",
] as const;

describe("package public API & metadata contract", () => {
  it("exports all 25 concise component symbols and 25 Component-suffixed aliases", () => {
    const api = PublicApi as Record<string, unknown>;

    for (const name of EXPECTED_COMPONENTS) {
      const alias = `${name}Component`;
      expect(api[name], `Missing concise export ${name}`).toBeDefined();
      expect(api[alias], `Missing suffixed alias ${alias}`).toBe(api[name]);
    }

    expect(PublicApi.JS_COMPONENTS).toHaveLength(25);
    for (const name of EXPECTED_COMPONENTS) {
      expect(PublicApi.JS_COMPONENTS).toContain(api[name]);
    }
  });

  it("exports JsSlotDirective, JsToastService, and JS_PANEL_REFRESH_SCROLL without a module-level toast singleton", () => {
    expect(PublicApi.JsSlotDirective).toBeDefined();
    expect(PublicApi.JsToastService).toBeDefined();
    expect(PublicApi.JS_PANEL_REFRESH_SCROLL).toBeDefined();
    expect("toast" in PublicApi).toBe(false);
  });

  it("declares valid npm package metadata, style exports, and Angular 21+ peer dependencies", () => {
    expect(pkg.name).toBe("@steelmasterj/js-components-angular");
    expect(pkg.version).toMatch(/^\d+\.\d+\.\d+(-[\w.-]+)?$/);
    expect(pkg.license).toBe("MIT");
    expect(pkg.publishConfig).toEqual({ access: "public" });
    expect(pkg.sideEffects).toEqual(["**/*.css"]);
    expect(pkg.exports["./style.css"]).toEqual({ default: "./style.css" });
    expect(pkg.exports["./styles/tokens.css"]).toEqual({ default: "./styles/tokens.css" });
    expect(pkg.exports["./styles/base.css"]).toEqual({ default: "./styles/base.css" });
    expect(pkg.peerDependencies["@angular/core"]).toBe(">=21.0.0");
    expect(pkg.peerDependenciesMeta?.["@angular/router"]).toEqual({ optional: true });
    expect(pkg.peerDependencies["@angular/common"]).toBe(">=21.0.0");
    expect(pkg.peerDependencies["@angular/forms"]).toBe(">=21.0.0");
    expect(pkg.peerDependencies["@angular/router"]).toBe(">=21.0.0");
  });
});
