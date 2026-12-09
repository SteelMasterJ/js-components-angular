import { Component, signal } from "@angular/core";
import {
  JsIcon,
  JsNavItem,
  type JsNavItemClickEvent,
  type JsNavItemData,
  type JsNavItemTheme,
  type JsSize,
} from "@steelmasterj/js-components-angular";
import { demoThumb } from "../../data/demo-assets";

@Component({
  selector: "pg-demo-js-nav-item",
  standalone: true,
  imports: [JsIcon, JsNavItem],
  template: `
    <div class="pg-stack">
      @if (lastNavClick()) {
        <p class="pg-hint" role="status" aria-live="polite">
          Last clicked item: <strong>{{ lastNavClick() }}</strong>
        </p>
      }

      <!-- Interactive Types & States -->
      <div class="pg-card">
        <h3>Interactive Types &amp; States</h3>
        <div class="pg-row">
          <js-nav-item
            [item]="{ label: 'Action Button', icon: 'check', button: 'button' }"
            theme="blue"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{
              label: 'Active Item',
              icon: 'bell',
              active: true,
              notifyCount: 3,
              notifyUnits: 'alert',
              button: 'button'
            }"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{
              label: 'Angular Docs',
              linkExt: 'https://angular.dev',
              tip: 'Opens in new tab',
              tipPos: 't'
            }"
            theme="lightblue"
          />
          <js-nav-item
            [item]="{
              label: 'Internal Route',
              route: '#navitem-heading',
              arrow: true
            }"
            theme="light"
          />
          <js-nav-item
            [item]="{ label: 'Loading...', wait: true, disabled: true, button: 'button' }"
            theme="blue"
          />
          <js-nav-item
            [item]="{
              label: '*Composed* Item',
              subLabel: 'Tags + Icon + Notify + Action',
              tags: 'gn[New] bl[v21]',
              icon: 'search',
              notifyCount: 7,
              notifyColor: 'red',
              arrow: true,
              tip: 'Hover or keyboard focus me!',
              tipPos: 'tr',
              button: 'button'
            }"
            [parseMarkdown]="true"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
        </div>
      </div>

      <!-- Dropdown Menus (Viewport-Aware Positioning) -->
      <div class="pg-card">
        <h3>Dropdown Menus (Nested Submenu, Light Right-Aligned &amp; Tabbed — Auto-Flips Near Viewport Edges)</h3>
        <div class="pg-row">
          <js-nav-item
            [item]="navDropdownSimple"
            theme="dark"
            dropTheme="dark"
            dropSize="md"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="navDropdownLight"
            theme="light"
            dropTheme="light"
            dropSize="sm"
            [dropRight]="true"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="navDropdownTabbed"
            theme="blue"
            [dropTabs]="true"
            dropTheme="dark"
            dropSize="lg"
            [parseMarkdown]="true"
            (itemClick)="onNavClick($event)"
          />
        </div>
      </div>

      <!-- All Color Themes -->
      <div class="pg-card">
        <h3>Color Themes (Solid, Soft &amp; Text Variants)</h3>
        <div class="pg-row">
          @for (t of lightBgThemes; track t) {
            <js-nav-item
              [item]="{ label: t, button: 'button' }"
              [theme]="t"
              size="sm"
              (itemClick)="onNavClick($event)"
            />
          }
        </div>
        <div class="pg-row pg-dark-strip">
          @for (t of darkBgThemes; track t) {
            <js-nav-item
              [item]="{ label: t, button: 'button' }"
              [theme]="t"
              size="sm"
              (itemClick)="onNavClick($event)"
            />
          }
        </div>
      </div>

      <!-- Sizes -->
      <div class="pg-card">
        <h3>Sizes (xs, sm, md, lg, xl, xxl)</h3>
        <div class="pg-row">
          @for (s of sizes; track s) {
            <js-nav-item
              [item]="{ label: s.toUpperCase(), icon: 'check', button: 'button' }"
              [size]="s"
              theme="lightblue"
              (itemClick)="onNavClick($event)"
            />
          }
        </div>
      </div>

      <!-- Shapes -->
      <div class="pg-card">
        <h3>Shapes (Circle, Thumbnail Card &amp; Inset)</h3>
        <div class="pg-row">
          <js-nav-item
            [item]="{ label: 'Profile', icon: 'bell', button: 'button' }"
            theme="blue"
            [circle]="true"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{
              label: 'Thumbnail Card',
              subLabel: 'Responsive image card',
              img: thumb,
              imgAlt: 'Geometric card preview',
              tags: ['Featured'],
              notifyCount: 2,
              button: 'button'
            }"
            theme="light"
            [thumb]="true"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{ label: 'Inset Style', icon: 'check', button: 'button' }"
            theme="lightblue"
            [inset]="true"
            (itemClick)="onNavClick($event)"
          />
        </div>
      </div>

      <!-- Sub-Item: NavItemIcon housed inside JsNavItem -->
      <div class="pg-card">
        <h3>Sub-Item: NavItemIcon (Built-in Icon, Custom SVG Slot, Number &amp; Thumbnail)</h3>
        <div class="pg-row">
          <js-nav-item
            [item]="{ label: 'Built-in Icon', icon: 'bell', iconColor: '#1d6f90', button: 'button' }"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{ label: 'Custom SVG Slot', subLabel: 'Zero FontAwesome', button: 'button' }"
            theme="purple"
            (itemClick)="onNavClick($event)"
          >
            <js-icon js-icon>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </js-icon>
          </js-nav-item>
          <js-nav-item
            [item]="{ label: 'Active Users', subLabel: 'Number media', number: 42, button: 'button' }"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{
              label: 'Avatar Thumbnail',
              subLabel: 'Inline image',
              img: thumb,
              imgAlt: 'Sample geometric avatar',
              button: 'button'
            }"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
        </div>
      </div>

      <!-- Sub-Item: NavItemLabels housed inside JsNavItem -->
      <div class="pg-card">
        <h3>Sub-Item: NavItemLabels (Truncated vs Wrapped &amp; Markdown)</h3>
        <div class="pg-grid-2">
          <js-nav-item
            [block]="true"
            theme="light"
            [item]="{
              label: 'Single Line Truncated Label That Is Very Long For Testing Overflow',
              subLabel: 'Compact truncated subtitle',
              button: 'button'
            }"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [block]="true"
            theme="light"
            [parseMarkdown]="true"
            [wrap]="true"
            [item]="{
              label: '*Formatted* Label gn[New]',
              subLabel: 'Wrapped _subtitle_ that flows cleanly across narrow viewports.',
              button: 'button'
            }"
            (itemClick)="onNavClick($event)"
          />
        </div>
      </div>

      <!-- Sub-Item: NavItemNotify housed inside JsNavItem -->
      <div class="pg-card">
        <h3>Sub-Item: NavItemNotify (All WCAG AA Badge Colors, Counts, Labels &amp; Icons)</h3>
        <div class="pg-row">
          <js-nav-item
            [item]="{ label: 'Messages', notifyCount: 3, notifyUnits: 'message', button: 'button' }"
            notifyColor="orange"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{ label: 'Alerts', notifyCount: 12, notifyUnits: 'alert', button: 'button' }"
            notifyColor="red"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{ label: 'Status', notifyLabel: 'Online', notifyIcon: 'check', button: 'button' }"
            notifyColor="green"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{ label: 'Updates', notifyCount: 5, notifyIcon: 'bell', button: 'button' }"
            notifyColor="blue"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{ label: 'Archived', notifyLabel: 'Muted', button: 'button' }"
            notifyColor="grey"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{ label: 'Light Badge', notifyLabel: 'Info', button: 'button' }"
            notifyColor="light"
            theme="dark"
            (itemClick)="onNavClick($event)"
          />
        </div>
      </div>

      <!-- Sub-Item: NavItemTags housed inside JsNavItem -->
      <div class="pg-card">
        <h3>Sub-Item: NavItemTags (Array Tags &amp; Colored Markdown Tags)</h3>
        <div class="pg-row pg-row--spacious">
          <js-nav-item
            [item]="{
              label: 'Array Tags',
              subLabel: 'Semantic tag list overlay',
              tags: ['Angular 21', 'WCAG AA'],
              button: 'button'
            }"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{
              label: 'Markdown Tags',
              subLabel: 'Color-coded status tags',
              tags: 'bl[Info] gn[Stable] or[Beta]',
              button: 'button'
            }"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
        </div>
      </div>

      <!-- Sub-Item: NavItemActions housed inside JsNavItem -->
      <div class="pg-card">
        <h3>Sub-Item: NavItemActions (External, Spinner, Check, Arrow, Dropdown, Kabob &amp; Custom Slot)</h3>
        <div class="pg-row">
          <js-nav-item
            [item]="{ label: 'External', linkExt: 'https://angular.dev' }"
            theme="light"
          />
          <js-nav-item
            [item]="{ label: 'Working', wait: true, button: 'button' }"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{ label: 'Saved', check: true, button: 'button' }"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{ label: 'Continue', arrow: true, button: 'button' }"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{ label: 'Options', kabob: true, button: 'button' }"
            theme="light"
            (itemClick)="onNavClick($event)"
          />
          <js-nav-item
            [item]="{ label: 'Custom Action SVG', button: 'button' }"
            theme="lightblue"
            (itemClick)="onNavClick($event)"
          >
            <js-icon js-action>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M5 12h14M12 5l7 7-7 7"
                  stroke="currentColor"
                  stroke-width="2"
                  fill="none"
                />
              </svg>
            </js-icon>
          </js-nav-item>
        </div>
      </div>
    </div>
  `,
})
export class DemoJsNavItem {
  readonly thumb = demoThumb;
  readonly lastNavClick = signal("");

  readonly lightBgThemes: JsNavItemTheme[] = [
    "light",
    "dark",
    "dark-text",
    "lightblue",
    "blue",
    "blue-text",
    "darkblue",
    "darkblue-text",
    "green",
    "green-text",
    "orange",
    "orange-text",
    "lightorange",
    "purple",
    "purple-text",
    "heading",
    "light-xray",
  ];

  readonly darkBgThemes: JsNavItemTheme[] = [
    "light-text",
    "headingdark",
    "dark-xray",
  ];

  readonly sizes: JsSize[] = ["xs", "sm", "md", "lg", "xl", "xxl"];

  readonly navDropdownSimple: JsNavItemData = {
    label: "Dark Dropdown",
    icon: "list-ul",
    items: [
      { header: true, label: "Quick Actions" },
      { label: "Profile", icon: "check", onClick: () => this.lastNavClick.set("Profile") },
      { label: "Notifications", icon: "bell", notifyCount: 4, onClick: () => this.lastNavClick.set("Notifications") },
      { divider: true },
      {
        label: "More Options",
        items: [
          { label: "Nested Action A", onClick: () => this.lastNavClick.set("Nested Action A") },
          { label: "External Guide", linkExt: "https://angular.dev" },
        ],
      },
    ],
  };

  readonly navDropdownLight: JsNavItemData = {
    label: "Light Menu",
    icon: "ellipsis-vertical",
    items: [
      { label: "Edit", icon: "check", onClick: () => this.lastNavClick.set("Edit") },
      { label: "Duplicate", onClick: () => this.lastNavClick.set("Duplicate") },
      { divider: true },
      { label: "Disabled Option", disabled: true },
    ],
  };

  readonly navDropdownTabbed: JsNavItemData = {
    label: "Tabbed Dropdown",
    icon: "table-cells",
    items: [
      {
        id: "recent",
        label: "Recent",
        items: [
          { label: "*Project Alpha* gn[Active]", subLabel: "Updated 2m ago", onClick: () => this.lastNavClick.set("Project Alpha") },
          { label: "Design Tokens", subLabel: "Updated 1h ago", onClick: () => this.lastNavClick.set("Design Tokens") },
        ],
      },
      {
        id: "starred",
        label: "Starred",
        items: [
          { label: "Component Guide bl[Docs]", linkExt: "https://angular.dev" },
          { label: "Accessibility Checklist", icon: "check", onClick: () => this.lastNavClick.set("Accessibility Checklist") },
        ],
      },
    ],
  };

  onNavClick(e: JsNavItemClickEvent): void {
    this.lastNavClick.set(e.item?.label || "(unnamed)");
  }
}
