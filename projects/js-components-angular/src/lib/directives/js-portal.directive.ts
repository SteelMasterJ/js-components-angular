import { DOCUMENT, isPlatformBrowser } from "@angular/common";
import {
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  effect,
  inject,
  input,
} from "@angular/core";

/**
 * Lightweight, SSR-safe DOM portal directive (Vue `<Teleport>` parity, zero CDK dependency).
 * Moves the host element into the target container (`body`, CSS selector, or `HTMLElement`)
 * while preserving Angular change detection and component-scoped styles, and cleans up on destroy.
 */
@Directive({
  selector: "[jsPortal]",
  standalone: true,
})
export class JsPortalDirective {
  readonly target = input<string | HTMLElement>("body", { alias: "jsPortal" });
  readonly disabled = input<boolean>(false, { alias: "jsPortalDisabled" });

  private readonly elRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private originalParent: Node | null = null;
  private placeholder: Comment | null = null;
  private mountedInPortal = false;

  constructor() {
    effect(() => {
      const disabled = this.disabled();
      const target = this.target();

      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      if (disabled) {
        this.restoreToOrigin();
      } else {
        this.mountToTarget(target);
      }
    });

    this.destroyRef.onDestroy(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const el = this.elRef.nativeElement;
      if (this.mountedInPortal && el.parentNode) {
        el.parentNode.removeChild(el);
      }
      if (this.placeholder?.parentNode) {
        this.placeholder.parentNode.removeChild(this.placeholder);
      }
      this.placeholder = null;
      this.originalParent = null;
      this.mountedInPortal = false;
    });
  }

  private resolveTarget(target: string | HTMLElement): HTMLElement | null {
    if (typeof target === "string") {
      const trimmed = target.trim();
      if (!trimmed || trimmed === "body") return this.doc.body;
      try {
        return this.doc.querySelector<HTMLElement>(trimmed) ?? this.doc.body;
      } catch {
        return this.doc.body;
      }
    }
    return target ?? this.doc.body;
  }

  private mountToTarget(target: string | HTMLElement): void {
    const el = this.elRef.nativeElement;
    const container = this.resolveTarget(target);
    if (!container || el.parentNode === container) {
      this.mountedInPortal = Boolean(container && el.parentNode === container);
      return;
    }

    if (!this.placeholder && el.parentNode) {
      this.originalParent = el.parentNode;
      this.placeholder = this.doc.createComment("js-portal");
      el.parentNode.insertBefore(this.placeholder, el);
    }

    container.appendChild(el);
    this.mountedInPortal = true;
  }

  private restoreToOrigin(): void {
    const el = this.elRef.nativeElement;
    if (this.mountedInPortal && this.placeholder?.parentNode) {
      this.placeholder.parentNode.insertBefore(el, this.placeholder);
      this.placeholder.parentNode.removeChild(this.placeholder);
      this.placeholder = null;
      this.mountedInPortal = false;
    } else if (this.mountedInPortal && this.originalParent) {
      this.originalParent.appendChild(el);
      this.mountedInPortal = false;
    }
  }
}
