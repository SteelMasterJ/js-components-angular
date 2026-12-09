import type { Router } from "@angular/router";

export interface ResolveLinkOptions {
  to?: string | unknown[] | null;
  href?: string | null;
  isButton?: boolean | string;
  hasDropdown?: boolean;
}

/**
 * Resolves the appropriate interactive element tag (`"a"` or `"button"`).
 * In Angular, internal router links render semantic `<a>` elements with
 * optional SPA click interception via `inject(Router, { optional: true })`.
 */
export function resolveLinkTag({
  to = null,
  href = null,
  isButton = false,
  hasDropdown = false,
}: ResolveLinkOptions = {}): "a" | "button" {
  if (isButton || hasDropdown) {
    return "button";
  }
  if (href) {
    return "a";
  }
  if (to && (typeof to === "string" || (Array.isArray(to) && to.length > 0))) {
    return "a";
  }
  return "button";
}

/**
 * Checks whether a mouse click should be intercepted by Angular Router
 * (normal primary left-click without modifier keys).
 */
export function shouldHandleRouterClick(event: MouseEvent): boolean {
  return (
    event.button === 0 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

/**
 * Resolves a displayable `href` string for an internal link target, using
 * Angular Router's `createUrlTree`/`serializeUrl` when available.
 */
export function resolveRouterHref(
  router: Router | null | undefined,
  to: string | unknown[] | null | undefined
): string | undefined {
  if (!to) return undefined;
  if (typeof to === "string") {
    if (to.startsWith("#")) return to;
    if (router) {
      try {
        return router.serializeUrl(router.parseUrl(to));
      } catch {
        return to;
      }
    }
    return to;
  }
  if (Array.isArray(to) && to.length > 0) {
    if (router) {
      try {
        return router.serializeUrl(router.createUrlTree(to));
      } catch {
        return to.map(String).join("/");
      }
    }
    return to.map(String).join("/");
  }
  return undefined;
}

/**
 * Navigates via Angular Router if present and target is an internal route.
 * Returns `true` if navigation was handled by Angular Router.
 */
export function navigateWithRouter(
  router: Router | null | undefined,
  to: string | unknown[] | null | undefined,
  event: MouseEvent
): boolean {
  if (!router || !to || !shouldHandleRouterClick(event)) {
    return false;
  }
  if (typeof to === "string") {
    if (to.startsWith("#")) {
      return false;
    }
    event.preventDefault();
    void router.navigateByUrl(to);
    return true;
  }
  if (Array.isArray(to) && to.length > 0) {
    event.preventDefault();
    void router.navigate(to);
    return true;
  }
  return false;
}
