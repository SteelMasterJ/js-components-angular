import { InjectionToken } from "@angular/core";

/**
 * Injection token provided by `JsPanel` so nested components (like `JsPanelNav`)
 * can ask the parent panel to recompute scroll-hint nudges after filtering/resizing.
 */
export const JS_PANEL_REFRESH_SCROLL = new InjectionToken<() => void>(
  "JS_PANEL_REFRESH_SCROLL"
);
