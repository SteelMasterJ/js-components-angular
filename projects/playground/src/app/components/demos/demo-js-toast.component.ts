import { Component, inject, signal } from "@angular/core";
import {
  JsInput,
  JsNavItem,
  JsToast,
  JsToastService,
  type JsAlertType,
  type JsToastPosition,
} from "@steelmasterj/js-components-angular";
import { ToastConfigService } from "../../services/toast-config.service";

@Component({
  selector: "pg-demo-js-toast",
  standalone: true,
  imports: [JsInput, JsNavItem, JsToast],
  template: `
    <div class="pg-stack">
      <div class="pg-card">
        <h3>Programmatic Queue (<code>JsToastService: info / success / warning / danger</code>)</h3>
        <div class="pg-row" style="margin-bottom: 0.75rem;">
          <js-nav-item
            size="sm"
            theme="blue"
            [item]="{ label: 'Trigger Info', icon: 'info-circle', button: 'button' }"
            (itemClick)="triggerDemoToast('info')"
          />
          <js-nav-item
            size="sm"
            theme="green"
            [item]="{ label: 'Trigger Success', icon: 'check-circle', button: 'button' }"
            (itemClick)="triggerDemoToast('success')"
          />
          <js-nav-item
            size="sm"
            theme="orange"
            [item]="{ label: 'Trigger Warning', icon: 'warning-triangle', button: 'button' }"
            (itemClick)="triggerDemoToast('warning')"
          />
          <js-nav-item
            size="sm"
            theme="purple"
            [item]="{ label: 'Trigger Danger', icon: 'danger-circle', button: 'button' }"
            (itemClick)="triggerDemoToast('danger')"
          />
          <js-nav-item
            size="sm"
            theme="dark"
            [item]="{ label: 'Manual Dismiss Only', button: 'button' }"
            (itemClick)="triggerPersistentToast()"
          />
          <js-nav-item
            size="sm"
            theme="light"
            [item]="{ label: 'With Undo Action', button: 'button' }"
            (itemClick)="triggerUndoToast()"
          />
          <js-nav-item
            size="sm"
            theme="lightblue"
            [item]="{ label: 'Solid + Markdown', button: 'button' }"
            (itemClick)="triggerSolidToast()"
          />
          <js-nav-item
            size="sm"
            theme="light"
            [item]="{ label: 'Clear All', button: 'button' }"
            (itemClick)="clearToasts()"
          />
        </div>

        <div class="pg-row">
          <js-input
            [value]="toastConfig.position()"
            (valueChange)="onPositionChange($event)"
            type="select"
            label="Toast Position"
            size="sm"
            [items]="toastPositionOptions"
          />
        </div>
      </div>

      <div class="pg-card">
        <h3>Declarative <code>[(open)]</code> Snackbar (Light &amp; Dark)</h3>
        <div class="pg-row">
          <js-nav-item
            size="sm"
            theme="lightblue"
            [item]="{
              label: singleSnackbarOpen() ? 'Hide Light Snackbar' : 'Show [(open)] Snackbar',
              button: 'button'
            }"
            (itemClick)="singleSnackbarOpen.set(!singleSnackbarOpen())"
          />
          <js-nav-item
            size="sm"
            theme="dark"
            [item]="{
              label: darkSnackbarOpen() ? 'Hide Dark Snackbar' : 'Show Dark Snackbar',
              button: 'button'
            }"
            (itemClick)="darkSnackbarOpen.set(!darkSnackbarOpen())"
          />
        </div>
      </div>

      <js-toast
        [(open)]="singleSnackbarOpen"
        type="success"
        position="bottom-center"
        [autoDismiss]="false"
        title="Declarative Snackbar"
        message="Controlled directly with [(open)] and manual dismiss."
      />

      <js-toast
        [(open)]="darkSnackbarOpen"
        type="info"
        theme="dark"
        variant="outline"
        position="top-center"
        [autoDismiss]="false"
        title="Dark Theme Snackbar"
        message="Rendered with theme='dark' and variant='outline'."
      />
    </div>
  `,
})
export class DemoJsToast {
  private readonly toast = inject(JsToastService);
  protected readonly toastConfig = inject(ToastConfigService);

  readonly singleSnackbarOpen = signal<boolean | undefined>(false);
  readonly darkSnackbarOpen = signal<boolean | undefined>(false);

  readonly toastPositionOptions = [
    { label: "Bottom Center", value: "bottom-center" },
    { label: "Bottom Right", value: "bottom-right" },
    { label: "Bottom Left", value: "bottom-left" },
    { label: "Top Right", value: "top-right" },
    { label: "Top Center", value: "top-center" },
    { label: "Top Left", value: "top-left" },
  ];

  triggerDemoToast(type: JsAlertType): void {
    const copy: Record<JsAlertType, { title: string; message: string }> = {
      info: { title: "Info", message: "Auto-dismisses in 5s (hover or focus to pause)." },
      success: { title: "Success", message: "Profile preferences saved." },
      warning: { title: "Warning", message: "API rate limit is at 85%." },
      danger: { title: "Error", message: "Could not sync changes to remote." },
    };
    this.toast[type](copy[type].message, { title: copy[type].title });
  }

  triggerPersistentToast(): void {
    this.toast.info("This snackbar stays open until manually dismissed.", {
      title: "Manual Dismiss",
      duration: 0,
    });
  }

  triggerUndoToast(): void {
    const id = this.toast.warning("Archived 3 items.", {
      title: "Action Required",
      duration: 7000,
      actionLabel: "Undo",
      onAction: () => {
        this.toast.dismiss(id);
        this.toast.success("Archive undone!");
      },
    });
  }

  triggerSolidToast(): void {
    this.toast.success("Solid variant notification with *markdown* gn[Live].", {
      title: "Published",
      variant: "solid",
      parseMarkdown: true,
    });
  }

  clearToasts(): void {
    this.toast.clear();
  }

  onPositionChange(val: string | number | null): void {
    if (typeof val === "string" && val) {
      this.toastConfig.position.set(val as JsToastPosition);
    }
  }
}
