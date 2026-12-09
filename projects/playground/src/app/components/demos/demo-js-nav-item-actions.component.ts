import { Component } from "@angular/core";
import {
  JsIcon,
  JsNavItem,
  JsNavItemActions,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-nav-item-actions",
  standalone: true,
  imports: [JsIcon, JsNavItem, JsNavItemActions],
  template: `
    <div class="pg-stack">
      <div class="pg-card">
        <h3>Standalone <code>JsNavItemActions</code> Priority &amp; States</h3>
        <div class="pg-row">
          <span class="pg-chip"><js-nav-item-actions [item]="{ linkExt: 'https://angular.dev' }" /> linkExt</span>
          <span class="pg-chip"><js-nav-item-actions [item]="{ wait: true }" /> wait (spinner)</span>
          <span class="pg-chip"><js-nav-item-actions [item]="{ check: true }" /> check</span>
          <span class="pg-chip"><js-nav-item-actions [item]="{ arrow: true }" /> arrow</span>
          <span class="pg-chip"><js-nav-item-actions [item]="{ items: [{ label: 'A' }] }" /> items (caret-down)</span>
          <span class="pg-chip"><js-nav-item-actions [item]="{ kabob: true }" /> kabob</span>
          <span class="pg-chip"><js-nav-item-actions [item]="{ actionIcon: 'search', actionIconColor: '#1d6f90' }" /> actionIcon override</span>
          <span class="pg-chip">
            <js-nav-item-actions [item]="{ arrow: true }">
              <js-icon color="#a64b00">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" stroke-width="2" fill="none" />
                </svg>
              </js-icon>
            </js-nav-item-actions>
            Custom SVG slot
          </span>
        </div>
      </div>

      <div class="pg-card">
        <h3>Composed Inside <code>JsNavItem</code> (Including <code>actionIcon: false</code> Suppression)</h3>
        <div class="pg-row">
          <js-nav-item theme="light" [item]="{ label: 'External', linkExt: 'https://angular.dev' }" />
          <js-nav-item theme="light" [item]="{ label: 'External (No Icon)', linkExt: 'https://angular.dev', actionIcon: false }" />
          <js-nav-item theme="light" [item]="{ label: 'Working', wait: true, button: 'button' }" />
          <js-nav-item theme="light" [item]="{ label: 'Saved', check: true, button: 'button' }" />
          <js-nav-item theme="light" [item]="{ label: 'Continue', arrow: true, button: 'button' }" />
          <js-nav-item theme="light" [item]="{ label: 'Options', kabob: true, button: 'button' }" />
        </div>
      </div>
    </div>
  `,
})
export class DemoJsNavItemActions {}
