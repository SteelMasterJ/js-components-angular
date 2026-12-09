import { Component, signal } from "@angular/core";
import {
  JsIcon,
  JsNavItem,
  JsNavItemNotify,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-nav-item-notify",
  standalone: true,
  imports: [JsIcon, JsNavItem, JsNavItemNotify],
  template: `
    <div class="pg-stack">
      <div class="pg-card">
        <h3>All WCAG AA Badge Colors (<code>notifyColor</code>)</h3>
        <div class="pg-row">
          <span class="pg-chip">
            <js-nav-item-notify [item]="{ notifyCount: 3, notifyUnits: 'message' }" notifyColor="orange" />
            orange (default)
          </span>
          <span class="pg-chip">
            <js-nav-item-notify [item]="{ notifyCount: 12, notifyUnits: 'alert' }" notifyColor="red" />
            red
          </span>
          <span class="pg-chip">
            <js-nav-item-notify [item]="{ notifyLabel: 'Online', notifyIcon: 'check' }" notifyColor="green" />
            green + label + icon
          </span>
          <span class="pg-chip">
            <js-nav-item-notify [item]="{ notifyCount: 5, notifyIcon: 'bell' }" notifyColor="blue" />
            blue + count + icon
          </span>
          <span class="pg-chip">
            <js-nav-item-notify [item]="{ notifyLabel: 'Muted' }" notifyColor="grey" />
            grey / gray
          </span>
          <span class="pg-chip pg-dark-strip pg-dark-strip--flush">
            <js-nav-item-notify [item]="{ notifyLabel: 'Info' }" notifyColor="light" />
            light / white
          </span>
        </div>
      </div>

      <div class="pg-card">
        <h3>Live Region (<code>live=true</code>, <code>aria-live="polite"</code>) &amp; Custom <code>[js-icon]</code> Slot</h3>
        <div class="pg-row">
          <js-nav-item-notify
            [item]="{ notifyCount: liveCount(), notifyUnits: 'unread item' }"
            notifyColor="blue"
            [live]="true"
          />
          <js-nav-item
            size="xs"
            theme="light"
            [item]="{ label: '-1', button: 'button' }"
            (itemClick)="dec()"
          />
          <js-nav-item
            size="xs"
            theme="blue"
            [item]="{ label: '+1', button: 'button' }"
            (itemClick)="inc()"
          />
          <js-nav-item-notify [item]="{ notifyLabel: 'Starred' }" notifyColor="orange">
            <js-icon js-icon>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </js-icon>
          </js-nav-item-notify>
        </div>
      </div>

      <div class="pg-card">
        <h3>Composed Inside <code>JsNavItem</code></h3>
        <div class="pg-row">
          <js-nav-item
            theme="light"
            notifyColor="red"
            [item]="{ label: 'Inbox', icon: 'bell', notifyCount: 9, notifyUnits: 'message', button: 'button' }"
          />
          <js-nav-item
            theme="dark"
            notifyColor="light"
            [item]="{ label: 'Deployments', notifyLabel: 'Synced', notifyIcon: 'check', button: 'button' }"
          />
        </div>
      </div>
    </div>
  `,
})
export class DemoJsNavItemNotify {
  readonly liveCount = signal(3);

  dec(): void {
    this.liveCount.update((n) => Math.max(0, n - 1));
  }

  inc(): void {
    this.liveCount.update((n) => n + 1);
  }
}
