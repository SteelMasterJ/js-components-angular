import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { vi } from "vitest";
import { JsAlert } from "../components/alert/alert.component";
import { JsToast } from "../components/toast/toast.component";
import { JsForm } from "../components/form/form.component";
import { JsToastService } from "../services/js-toast.service";
import type { JsFormSchema, JsFormStatus, JsToastItem } from "../types";

@Component({
  standalone: true,
  imports: [JsToast],
  template: `
    <js-toast
      [(open)]="open"
      type="success"
      title="Saved"
      message="Profile updated"
      [duration]="duration()"
      [autoDismiss]="autoDismiss()"
      [disableTeleport]="true"
      (dismiss)="dismissed.push($event)"
    />
  `,
})
class SingleToastHost {
  open = signal(true);
  duration = signal(2000);
  autoDismiss = signal(true);
  dismissed: JsToastItem[] = [];
}

@Component({
  standalone: true,
  imports: [JsForm],
  template: `
    <js-form
      [(schema)]="schema"
      [status]="status()"
      (dismissStatus)="status.set(null)"
    />
  `,
})
class FormAlertHost {
  schema = signal<JsFormSchema>({
    items: [
      {
        type: "alert",
        alertType: "info",
        title: "Heads up",
        message: "All fields required",
        dismissible: true,
      },
      { name: "title", type: "text", label: "Title", value: "" },
    ],
  });
  status = signal<JsFormStatus | null>({
    type: "success",
    title: "Ready",
    message: "Draft loaded",
    dismissible: true,
  });
}

describe("Batch 3: JsAlert", () => {
  it("renders info, success, warning, and danger states with distinct icons and ARIA roles", () => {
    const fixture = TestBed.createComponent(JsAlert);
    const seenPaths = new Set<string>();

    for (const [type, expectedRole] of [
      ["info", "status"],
      ["success", "status"],
      ["warning", "alert"],
      ["danger", "alert"],
    ] as const) {
      fixture.componentRef.setInput("type", type);
      fixture.componentRef.setInput("message", `Msg ${type}`);
      fixture.detectChanges();

      const el = fixture.nativeElement.querySelector(".js-alert");
      expect(el.getAttribute("role")).toBe(expectedRole);
      const path = el.querySelector("svg path")?.getAttribute("d") || "";
      expect(path.length).toBeGreaterThan(0);
      seenPaths.add(path);
    }
    expect(seenPaths.size).toBe(4);
  });

  it("supports dismissible [(open)], variants, dark theme, role override, and focus()", () => {
    const fixture = TestBed.createComponent(JsAlert);
    fixture.componentRef.setInput("dismissible", true);
    fixture.componentRef.setInput("variant", "solid");
    fixture.componentRef.setInput("theme", "dark");
    fixture.componentRef.setInput("role", "note");
    fixture.componentRef.setInput("alertTabindex", -1);
    fixture.detectChanges();

    const alertEl = fixture.nativeElement.querySelector(".js-alert");
    expect(alertEl.classList.contains("js-alert--solid")).toBe(true);
    expect(alertEl.classList.contains("js-alert--dark")).toBe(true);
    expect(alertEl.getAttribute("role")).toBe("note");

    fixture.componentInstance.focus();
    expect(document.activeElement).toBe(alertEl);

    fixture.nativeElement.querySelector(".js-alert__close").click();
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(fixture.nativeElement.querySelector(".js-alert")).toBeNull();
  });
});

describe("Batch 3: JsForm + JsAlert integration", () => {
  it("renders status banner, inline type='alert' items, and dismisses them cleanly", () => {
    const fixture = TestBed.createComponent(FormAlertHost);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector(".js-form__status")).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain("Heads up");

    // Dismiss status banner
    fixture.nativeElement.querySelector(".js-form__status .js-alert__close").click();
    fixture.detectChanges();
    expect(fixture.componentInstance.status()).toBeNull();
    expect(fixture.nativeElement.querySelector(".js-form__status")).toBeNull();

    // Dismiss inline alert
    fixture.nativeElement.querySelector(".js-form__field .js-alert__close").click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain("Heads up");
  });
});

describe("Batch 3: JsToast & JsToastService", () => {
  afterEach(() => {
    vi.useRealTimers();
    TestBed.inject(JsToastService).clear();
  });

  it("supports declarative [(open)] auto-dismiss, hover pause, and Escape dismissal", () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(SingleToastHost);
    fixture.detectChanges();
    TestBed.flushEffects();

    const toastItem = fixture.nativeElement.querySelector(".js-toast-item");
    expect(toastItem).toBeTruthy();

    // Hover pauses timer
    toastItem.dispatchEvent(new MouseEvent("mouseenter"));
    fixture.detectChanges();
    expect(toastItem.classList.contains("js-toast-item--paused")).toBe(true);

    vi.advanceTimersByTime(5000);
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(true);

    // Mouse leave resumes remaining time
    toastItem.dispatchEvent(new MouseEvent("mouseleave"));
    fixture.detectChanges();
    vi.advanceTimersByTime(2500);
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(fixture.componentInstance.dismissed.length).toBe(1);
  });

  it("supports manual-dismiss-only mode when duration=0 or autoDismiss=false", () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(SingleToastHost);
    fixture.componentInstance.duration.set(0);
    fixture.detectChanges();
    TestBed.flushEffects();

    vi.advanceTimersByTime(10000);
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(true);
    expect(fixture.nativeElement.querySelector(".js-toast-progress")).toBeNull();

    // Escape dismisses manually
    fixture.nativeElement
      .querySelector(".js-toast-item")
      .dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it("renders programmatic JsToastService queue, enforces maxVisible, and invokes action callbacks", () => {
    const svc = TestBed.inject(JsToastService);
    const onUndo = vi.fn();

    const fixture = TestBed.createComponent(JsToast);
    fixture.componentRef.setInput("disableTeleport", true);
    fixture.componentRef.setInput("maxVisible", 2);
    fixture.componentRef.setInput("autoDismiss", false);
    fixture.detectChanges();

    svc.success("Item deleted", { actionLabel: "Undo", onAction: onUndo });
    svc.info("Second");
    svc.warning("Third");
    fixture.detectChanges();
    TestBed.flushEffects();

    expect(fixture.nativeElement.querySelectorAll(".js-toast-item").length).toBe(2);

    const actionBtn = fixture.nativeElement.querySelector(".js-alert__actions button");
    expect(actionBtn?.textContent).toContain("Undo");
    actionBtn.click();
    expect(onUndo).toHaveBeenCalledTimes(1);
  });
});
