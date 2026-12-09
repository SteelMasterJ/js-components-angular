import { Component, signal } from "@angular/core";
import {
  JsAlert,
  JsNavItem,
  JsSlotDirective,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-alert",
  standalone: true,
  imports: [JsAlert, JsNavItem, JsSlotDirective],
  template: `
    <div class="pg-stack">
      <div class="pg-card">
        <h3>All 4 Semantic States (Soft Default)</h3>
        <div class="pg-stack">
          <js-alert
            type="info"
            title="Information"
            message="A new version of **@steelmasterj/js-components-angular** is available."
            [parseMarkdown]="true"
          />
          <js-alert
            type="success"
            title="Changes Saved"
            message="Your workspace configuration has been updated."
          />
          <js-alert
            type="warning"
            title="Storage Almost Full"
            message="You are using 90% of your allocated quota."
          />
          <js-alert
            type="danger"
            title="Deployment Failed"
            message="Unable to reach the build server. Please try again."
          />
        </div>
      </div>

      <div class="pg-card">
        <h3>Solid, Outline &amp; Compact (size="sm") Variants + Custom Slots</h3>
        <div class="pg-stack">
          <js-alert
            type="success"
            variant="solid"
            title="Solid Success Banner"
            message="High-emphasis feedback with accessible contrast."
          />
          <js-alert
            type="info"
            variant="outline"
            size="sm"
            [hideIcon]="true"
            title="Compact Outline (size=sm, hideIcon=true)"
            message="Compact inline notice without a leading icon."
          />
          <js-alert
            type="warning"
            variant="outline"
            title="Outline Warning with JsNavItem Action"
            message="Review pending permissions before continuing."
          >
            <ng-template jsSlot="actions" let-dismiss="dismiss">
              <js-nav-item
                size="xs"
                theme="orange"
                [item]="{ label: 'Acknowledge', button: 'button' }"
                (itemClick)="dismiss()"
              />
            </ng-template>
          </js-alert>
          <js-alert
            [(open)]="alertDismissibleOpen"
            type="info"
            [dismissible]="true"
            title="Dismissible Alert (Custom SVG Icon)"
            message="Click the close button to dismiss, or restore below."
          >
            <svg js-icon viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          </js-alert>
          @if (!alertDismissibleOpen()) {
            <div>
              <js-nav-item
                size="sm"
                theme="light"
                [item]="{ label: 'Restore Dismissible Alert', button: 'button' }"
                (itemClick)="alertDismissibleOpen.set(true)"
              />
            </div>
          }
        </div>
      </div>

      <div class="pg-card pg-dark-card">
        <h3>Dark Theme Alerts</h3>
        <div class="pg-stack">
          <js-alert
            type="info"
            theme="dark"
            title="Dark Info"
            message="AA-compliant contrast on dark surfaces."
          />
          <js-alert
            type="success"
            theme="dark"
            variant="soft"
            title="Dark Success"
            message="Build artifacts verified cleanly."
          />
          <js-alert
            type="danger"
            theme="dark"
            variant="outline"
            title="Dark Outline Danger"
            message="Session expired. Sign in again to continue."
          />
        </div>
      </div>
    </div>
  `,
})
export class DemoJsAlert {
  readonly alertDismissibleOpen = signal(true);
}
