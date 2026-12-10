import { Injectable, signal } from "@angular/core";
import type { JsToastItem, JsToastOptions } from "../types";
import { createUid } from "../utils/uid";

function normalizeToast(
  input: string | JsToastOptions,
  overrides: JsToastOptions = {}
): JsToastItem {
  const base: JsToastOptions =
    typeof input === "string" ? { message: input } : input || {};
  const opts: JsToastOptions = { ...base, ...overrides };

  return {
    id: opts.id || createUid("js-toast"),
    type: opts.type || "info",
    title: opts.title || "",
    message: opts.message || "",
    duration: opts.duration,
    dismissible: opts.dismissible,
    variant: opts.variant,
    theme: opts.theme,
    icon: opts.icon || "",
    hideIcon: Boolean(opts.hideIcon),
    actionLabel: opts.actionLabel || "",
    onAction: typeof opts.onAction === "function" ? opts.onAction : null,
    parseMarkdown: opts.parseMarkdown ?? "",
  };
}

/**
 * Signal-backed Angular DI service for managing programmatic `<js-toast>` queues.
 * Isolated per Angular injector (SSR & TestBed safe with zero global mutable state).
 */
@Injectable({ providedIn: "root" })
export class JsToastService {
  private readonly _items = signal<JsToastItem[]>([]);
  readonly items = this._items.asReadonly();

  show(input: string | JsToastOptions, overrides: JsToastOptions = {}): string {
    const entry = normalizeToast(input, overrides);
    this._items.update((list) => {
      const idx = list.findIndex((item) => item.id === entry.id);
      if (idx !== -1) {
        const next = [...list];
        next[idx] = entry;
        return next;
      }
      return [...list, entry];
    });
    return entry.id;
  }

  info(input: string | JsToastOptions, opts: JsToastOptions = {}): string {
    return this.show(input, { ...opts, type: "info" });
  }

  success(input: string | JsToastOptions, opts: JsToastOptions = {}): string {
    return this.show(input, { ...opts, type: "success" });
  }

  warning(input: string | JsToastOptions, opts: JsToastOptions = {}): string {
    return this.show(input, { ...opts, type: "warning" });
  }

  danger(input: string | JsToastOptions, opts: JsToastOptions = {}): string {
    return this.show(input, { ...opts, type: "danger" });
  }

  dismiss(id: string): void {
    this._items.update((list) => list.filter((item) => item.id !== id));
  }

  clear(): void {
    this._items.set([]);
  }
}
