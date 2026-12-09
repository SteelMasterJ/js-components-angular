import { Component, signal } from "@angular/core";
import {
  JsIcon,
  JsNavItem,
  JsPanel,
  type JsNavItemClickEvent,
} from "@steelmasterj/js-components-angular";
import { demoHeroBg, demoThumb } from "../../data/demo-assets";

@Component({
  selector: "pg-demo-js-panel",
  standalone: true,
  imports: [JsIcon, JsNavItem, JsPanel],
  template: `
    <div class="pg-stack">
      @if (lastAction()) {
        <p class="pg-hint" role="status" aria-live="polite">
          Panel action clicked: <strong>{{ lastAction() }}</strong>
        </p>
      }

      <div class="pg-grid-2">
        <js-panel
          title="Scrollable *Panel* bl[Live]"
          [headingLevel]="3"
          [parseMarkdown]="true"
          icon="list-ul"
          height="sm"
          [scrollHint]="true"
          [footer]="{ label: 'View all activity', linkExt: 'https://angular.dev', icon: 'external' }"
        >
          <js-nav-item
            js-header-right
            size="xs"
            theme="lightblue"
            [item]="{ label: 'Refresh', button: 'button' }"
            (itemClick)="onAction($event)"
          />
          @for (n of lines; track n) {
            <p class="pg-panel-line">
              Activity entry #{{ n }} — scroll or click the accessible chevron nudge buttons.
            </p>
          }
        </js-panel>

        <js-panel
          as="article"
          title="Compact Card with Above Note"
          [headingLevel]="3"
          aboveNote="Featured gn[New]"
          [parseMarkdown]="true"
          [compact]="true"
          height="auto"
          [scroll]="false"
          [img]="thumb"
          imgAlt="Geometric emblem"
          banner="Updated today"
          [bannerDark]="false"
          notify="2 updates"
          [notifyDark]="false"
        >
          <p class="pg-panel-line">
            Uses semantic <code>&lt;article&gt;</code>, <code>&lt;header&gt;</code>, and
            <code>&lt;footer&gt;</code> with zero rigid <code>min-width</code> locks.
          </p>
          <js-nav-item
            js-footer
            size="sm"
            theme="blue"
            [item]="{ label: 'Open Details', arrow: true, button: 'button' }"
            (itemClick)="onAction($event)"
          />
        </js-panel>

        <js-panel
          title="Hero Background Panel"
          [headingLevel]="3"
          [titleBackgroundTransparent]="true"
          [backgroundImage]="heroBg"
          [backgroundImageShadeTop]="true"
          [backgroundImageZoom]="true"
          height="md"
          [scroll]="false"
          [primaryAction]="{ label: 'Explore', icon: 'search', button: 'button', circle: true }"
          [caption]="{ label: 'Hover to zoom background', link: '#panel-heading', dark: true }"
          (actionClick)="onAction($event)"
        >
          <js-icon js-icon color="#ffffff">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          </js-icon>
        </js-panel>

        <js-panel
          as="aside"
          title="Dark Title & SubActions Slot"
          [headingLevel]="3"
          [titleDark]="true"
          titleSize="lg"
          backgroundColor="#25282c"
          height="auto"
          [scroll]="false"
        >
          <div js-sub-actions class="pg-row" style="padding: 0.35rem 0;">
            <js-nav-item
              size="xs"
              theme="light-text"
              [item]="{ label: 'Filter', icon: 'search', button: 'button' }"
              (itemClick)="onAction($event)"
            />
            <js-nav-item
              size="xs"
              theme="light-text"
              [item]="{ label: 'Alerts', icon: 'bell', button: 'button' }"
              (itemClick)="onAction($event)"
            />
          </div>
          <p class="pg-panel-line" style="color: var(--js-color-text-inverse);">
            Demonstrates <code>as="aside"</code>, <code>titleDark</code>, <code>titleSize="lg"</code>,
            <code>backgroundColor</code>, and the <code>[js-sub-actions]</code> slot.
          </p>
        </js-panel>
      </div>
    </div>
  `,
})
export class DemoJsPanel {
  readonly thumb = demoThumb;
  readonly heroBg = demoHeroBg;
  readonly lines = [1, 2, 3, 4, 5, 6, 7, 8];
  readonly lastAction = signal("");

  onAction(e: JsNavItemClickEvent): void {
    this.lastAction.set(e.item?.label || "(panel action)");
  }
}
