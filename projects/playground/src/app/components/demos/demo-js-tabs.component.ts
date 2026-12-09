import { Component, signal } from "@angular/core";
import {
  JsIcon,
  JsSlotDirective,
  JsTabs,
  type JsTabItem,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-tabs",
  standalone: true,
  imports: [JsIcon, JsSlotDirective, JsTabs],
  template: `
    <div class="pg-stack">
      <div class="pg-card">
        <h3>
          Light Theme, Stretch (default), Icons, Badges &amp; Disabled Tab
          (value={{ activeTab1() }})
        </h3>
        <js-tabs
          [(value)]="activeTab1"
          [items]="tabItems1"
          ariaLabel="Account sections"
        >
          <ng-template jsSlot="tab-overview">
            <p>
              Use <strong>ArrowLeft</strong>, <strong>ArrowRight</strong>,
              <strong>Home</strong>, and <strong>End</strong> while focused on
              a tab to move cleanly across enabled tabs (skipping Disabled).
            </p>
          </ng-template>
          <ng-template jsSlot="tab-notifications">
            <p>
              You have 4 unread notifications rendered inside named template slot
              <code>jsSlot="tab-notifications"</code>.
            </p>
          </ng-template>
          <ng-template jsSlot="tab-settings">
            <p>
              Settings panel content (accessible <code>role="tabpanel"</code>).
            </p>
          </ng-template>
        </js-tabs>
      </div>

      <div class="pg-card">
        <h3>
          Dark Theme, Small Size, Start-Aligned + Markdown Labels &amp; Custom
          SVG Slot
        </h3>
        <js-tabs
          [(value)]="activeTab2"
          [items]="tabItems2"
          theme="dark"
          size="sm"
          align="start"
          [parseMarkdown]="true"
          ariaLabel="Dark theme tabs"
        >
          <ng-template jsSlot="tab-icon" let-index="index">
            @if (index === 0) {
              <js-icon>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                  />
                </svg>
              </js-icon>
            }
          </ng-template>
          <ng-template jsSlot="tab0">
            <p>
              Rendered via index-based slot <code>jsSlot="tab0"</code> with a custom
              slotted SVG icon.
            </p>
          </ng-template>
          <ng-template jsSlot="tab1">
            <p>Rendered via index-based slot <code>jsSlot="tab1"</code>.</p>
          </ng-template>
          <ng-template jsSlot="tab2">
            <p>Rendered via index-based slot <code>jsSlot="tab2"</code>.</p>
          </ng-template>
        </js-tabs>
      </div>

      <div class="pg-card">
        <h3>
          Large Size, Center-Aligned + Fallback Scoped panel Slot (5 Tabs —
          Responsive Scroll on Mobile)
        </h3>
        <js-tabs
          [items]="tabItems3"
          size="lg"
          align="center"
          ariaLabel="Large scrollable tabs"
        >
          <ng-template jsSlot="panel" let-item let-index="index">
            <p>
              Dynamic panel #{{ index + 1 }}: <strong>{{ item.label }}</strong>
              — {{ item.content }}
            </p>
          </ng-template>
        </js-tabs>
      </div>
    </div>
  `,
})
export class DemoJsTabs {
  readonly activeTab1 = signal<number | string | null>("overview");
  readonly activeTab2 = signal<number | string | null>(0);

  readonly tabItems1: JsTabItem[] = [
    { id: "overview", label: "Overview", icon: "search" },
    { id: "notifications", label: "Notifications", icon: "bell", badge: 4 },
    { id: "disabled", label: "Disabled", disabled: true },
    { id: "settings", label: "Settings", icon: "check" },
  ];

  readonly tabItems2: JsTabItem[] = [
    { label: "*Featured* gn[New]" },
    { label: "Analytics bl[Pro]" },
    { label: "Exports" },
  ];

  readonly tabItems3: JsTabItem[] = [
    { label: "General", content: "Core configuration options." },
    { label: "Security", content: "Password & 2FA controls." },
    { label: "Billing", content: "Invoices and subscription details." },
    { label: "Integrations", content: "Webhooks and API keys." },
    { label: "Audit Log", content: "Recent account activity." },
  ];
}
