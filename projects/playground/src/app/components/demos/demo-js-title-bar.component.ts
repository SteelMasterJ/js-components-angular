import { Component, signal } from "@angular/core";
import {
  JsIcon,
  JsNavItem,
  JsTitleBar,
  type JsNavItemClickEvent,
  type JsNavItemData,
  type JsTitleBarCrumb,
} from "@steelmasterj/js-components-angular";
import { demoThumb } from "../../data/demo-assets";

@Component({
  selector: "pg-demo-js-title-bar",
  standalone: true,
  imports: [JsIcon, JsNavItem, JsTitleBar],
  template: `
    <div class="pg-stack">
      @if (lastClick()) {
        <p class="pg-hint" role="status" aria-live="polite">
          TitleBar action clicked: <strong>{{ lastClick() }}</strong>
        </p>
      }

      <div class="pg-card">
        <h3>Full TitleBar (Breadcrumbs, Custom SVG Slot, Action Buttons, Docked Banner &amp; Description)</h3>
        <js-title-bar
          [headingLevel]="3"
          title="Design *System* gn[v0.1]"
          subTitle="Lightweight, accessible Angular 21 primitives"
          [parseMarkdown]="true"
          background="#e6f3f8"
          [crumbs]="crumbs"
          [buttons]="headerButtons"
          bannerIcon="bell"
          bannerLabel="Zero FontAwesome or Sass required — style SVGs directly from your app."
          bannerBackground="#ffffff"
          [bannerButtons]="bannerButtons"
          description="Semantic <header>, <nav><ol> breadcrumbs, configurable heading levels, and responsive stacking."
        >
          <js-icon js-icon color="#1d6f90">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          </js-icon>
        </js-title-bar>
      </div>

      <div class="pg-card pg-dark-card">
        <h3>Dark Theme + Dropdown Title Switcher</h3>
        <js-title-bar
          [headingLevel]="3"
          [dark]="true"
          title="Workspace Alpha"
          subTitle="Click heading to switch workspace"
          icon="table-cells"
          background="#1c1f23"
          dropTheme="dark"
          dropSize="md"
          [drop]="workspaceDrop"
        />
      </div>

      <div class="pg-card">
        <h3>Thumbnail Avatar + Custom <code>[js-actions]</code> Slot</h3>
        <js-title-bar
          [headingLevel]="3"
          title="Release Pipeline"
          subTitle="Automated CI &amp; npm packaging"
          [img]="thumb"
          imgAlt="Pipeline avatar"
          buttonSize="sm"
        >
          <js-nav-item
            js-actions
            size="sm"
            theme="green"
            [item]="{ label: 'Run Check', icon: 'check', button: 'button' }"
            (itemClick)="onNavClick($event)"
          />
        </js-title-bar>
      </div>
    </div>
  `,
})
export class DemoJsTitleBar {
  readonly thumb = demoThumb;
  readonly lastClick = signal("");

  readonly crumbs: JsTitleBarCrumb[] = [
    { label: "Home", route: "/" },
    { label: "Library", route: "#titlebar-heading" },
    { label: "Components" },
  ];

  readonly headerButtons: JsNavItemData[] = [
    { label: "Docs", linkExt: "https://angular.dev", theme: "light" },
    {
      label: "New Release",
      icon: "check",
      theme: "blue",
      button: "button",
      onClick: (_e, item) => this.lastClick.set(item.label || "(titlebar action)"),
    },
  ];

  readonly bannerButtons: JsNavItemData[] = [
    {
      label: "Dismiss",
      theme: "dark-text",
      button: "button",
      onClick: (_e, item) => this.lastClick.set(item.label || "(titlebar action)"),
    },
  ];

  readonly workspaceDrop: JsNavItemData[] = [
    { header: true, label: "Switch Workspace" },
    {
      label: "Workspace Alpha",
      active: true,
      icon: "check",
      onClick: (_e, item) => this.lastClick.set(item.label || "(titlebar action)"),
    },
    {
      label: "Workspace Beta",
      icon: "bell",
      onClick: (_e, item) => this.lastClick.set(item.label || "(titlebar action)"),
    },
    { divider: true },
    {
      label: "Create Workspace",
      icon: "chevron-right",
      onClick: (_e, item) => this.lastClick.set(item.label || "(titlebar action)"),
    },
  ];

  onNavClick(e: JsNavItemClickEvent): void {
    this.lastClick.set(e.item?.label || "(titlebar action)");
  }
}
