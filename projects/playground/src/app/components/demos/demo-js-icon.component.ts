import { Component, signal } from "@angular/core";
import {
  JsIcon,
  JsInput,
  JsInputCheckbox,
  JsNavItem,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-icon",
  standalone: true,
  imports: [JsIcon, JsInput, JsInputCheckbox, JsNavItem],
  template: `
    <div class="pg-stack">
      <div class="pg-card">
        <h3>Built-in Directional Icons</h3>
        <div class="pg-row">
          @for (iconName of directionalIcons; track iconName) {
            <span class="pg-chip">
              <js-icon [name]="iconName" />
              {{ iconName }}
            </span>
          }
        </div>
      </div>

      <div class="pg-card">
        <h3>Built-in Actions &amp; UI Chrome Icons</h3>
        <div class="pg-row">
          @for (iconName of actionIcons; track iconName) {
            <span class="pg-chip">
              <js-icon [name]="iconName" [spin]="iconName === 'spinner'" />
              {{ iconName }}{{ iconName === 'spinner' ? ' (spin)' : '' }}
            </span>
          }
        </div>
      </div>

      <div class="pg-card">
        <h3>Built-in Status &amp; View Icons (with Semantic Colors)</h3>
        <div class="pg-row">
          <span class="pg-chip"><js-icon name="info-circle" color="#1d6f90" /> info-circle</span>
          <span class="pg-chip"><js-icon name="check-circle" color="#1e7e34" /> check-circle</span>
          <span class="pg-chip"><js-icon name="warning-triangle" color="#a64b00" /> warning-triangle</span>
          <span class="pg-chip"><js-icon name="triangle-exclamation" color="#a64b00" /> triangle-exclamation</span>
          <span class="pg-chip"><js-icon name="alert" color="#c5221f" /> alert</span>
          <span class="pg-chip"><js-icon name="danger-circle" color="#c5221f" /> danger-circle</span>
          <span class="pg-chip"><js-icon name="x-circle" color="#c5221f" /> x-circle</span>
          <span class="pg-chip"><js-icon name="bell" /> bell</span>
          <span class="pg-chip"><js-icon name="list-ul" /> list-ul</span>
          <span class="pg-chip"><js-icon name="table-cells" /> table-cells</span>
        </div>
      </div>

      <div class="pg-card">
        <h3>Accessible Label (<code>role="img"</code>), Custom SVG Slot &amp; Interactive Tester</h3>
        <div class="pg-stack">
          <div class="pg-row">
            <span class="pg-chip">
              <js-icon label="Custom star" color="#a64b00">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                  />
                </svg>
              </js-icon>
              Custom SVG slot (with label="Custom star")
            </span>
            <span class="pg-chip">
              <js-icon name="check" color="#1e7e34" label="Verified" />
              Standalone meaningful icon (role="img")
            </span>
            <span class="pg-chip">
              <js-icon name="spinner" [spin]="true" color="#1d6f90" />
              Animated spin (honors prefers-reduced-motion)
            </span>
          </div>

          <div class="pg-grid-2">
            <js-input
              [(value)]="selectedIcon"
              type="select"
              label="Icon Name"
              size="sm"
              [items]="iconOptions"
            />
            <js-input
              [(value)]="selectedColor"
              type="select"
              label="Color Prop"
              size="sm"
              [items]="colorOptions"
            />
          </div>

          <div class="pg-row">
            <js-input-checkbox
              [(value)]="spinEnabled"
              label="Enable spin animation"
              size="sm"
            />
            <span class="pg-chip">
              Preview:
              <js-icon
                [name]="selectedIconStr()"
                [color]="selectedColorStr()"
                [spin]="!!spinEnabled()"
                [label]="'Preview ' + selectedIconStr()"
              />
              <code>{{ selectedIconStr() }}</code>
            </span>
            <js-nav-item
              size="xs"
              theme="light"
              [item]="{ label: 'Reset', button: 'button' }"
              (itemClick)="resetTester()"
            />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DemoJsIcon {
  readonly directionalIcons = [
    "chevron-down",
    "chevron-up",
    "chevron-left",
    "chevron-right",
    "angle-down",
    "angle-up",
    "angle-left",
    "angle-right",
    "caret-down",
    "caret-right",
  ];

  readonly actionIcons = [
    "search",
    "check",
    "close",
    "times",
    "external",
    "external-link-square-alt",
    "ellipsis-vertical",
    "spinner",
  ];

  readonly statusIcons = [
    "info-circle",
    "check-circle",
    "warning-triangle",
    "triangle-exclamation",
    "alert",
    "danger-circle",
    "x-circle",
    "bell",
    "list-ul",
    "table-cells",
  ];

  readonly selectedIcon = signal<string | number>("bell");
  readonly selectedColor = signal<string | number>("#1d6f90");
  readonly spinEnabled = signal<boolean | (string | number)[]>(false);

  readonly iconOptions = [
    ...this.directionalIcons,
    ...this.actionIcons,
    ...this.statusIcons,
  ].map((name) => ({ label: name, value: name }));

  readonly colorOptions = [
    { label: "Ocean Blue (#1d6f90)", value: "#1d6f90" },
    { label: "Forest Green (#1e7e34)", value: "#1e7e34" },
    { label: "Burnt Orange (#a64b00)", value: "#a64b00" },
    { label: "Crimson Red (#c5221f)", value: "#c5221f" },
    { label: "Royal Purple (#7b3896)", value: "#7b3896" },
    { label: "Inherit (empty)", value: "" },
  ];

  selectedIconStr(): string {
    return String(this.selectedIcon() ?? "bell");
  }

  selectedColorStr(): string {
    return String(this.selectedColor() ?? "");
  }

  resetTester(): void {
    this.selectedIcon.set("bell");
    this.selectedColor.set("#1d6f90");
    this.spinEnabled.set(false);
  }
}
