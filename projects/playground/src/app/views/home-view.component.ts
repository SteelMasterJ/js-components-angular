import { NgComponentOutlet } from "@angular/common";
import { Component, Type } from "@angular/core";
import {
  JsNavItem,
  JsPanel,
  JsPanelNav,
  JsTitleBar,
  type JsNavItemData,
} from "@steelmasterj/js-components-angular";
import { DemoJsAccordion } from "../components/demos/demo-js-accordion.component";
import { DemoJsAlert } from "../components/demos/demo-js-alert.component";
import { DemoJsBtnSplit } from "../components/demos/demo-js-btn-split.component";
import { DemoJsDrop } from "../components/demos/demo-js-drop.component";
import { DemoJsForm } from "../components/demos/demo-js-form.component";
import { DemoJsIcon } from "../components/demos/demo-js-icon.component";
import { DemoJsInputCheckbox } from "../components/demos/demo-js-input-checkbox.component";
import { DemoJsInputRadio } from "../components/demos/demo-js-input-radio.component";
import { DemoJsInput } from "../components/demos/demo-js-input.component";
import { DemoJsMarkdown } from "../components/demos/demo-js-markdown.component";
import { DemoJsModal } from "../components/demos/demo-js-modal.component";
import { DemoJsNavItem } from "../components/demos/demo-js-nav-item.component";
import { DemoJsNavList } from "../components/demos/demo-js-nav-list.component";
import { DemoJsPanelNavItem } from "../components/demos/demo-js-panel-nav-item.component";
import { DemoJsPanelNav } from "../components/demos/demo-js-panel-nav.component";
import { DemoJsPanel } from "../components/demos/demo-js-panel.component";
import { DemoJsTable } from "../components/demos/demo-js-table.component";
import { DemoJsTabs } from "../components/demos/demo-js-tabs.component";
import { DemoJsTitleBar } from "../components/demos/demo-js-title-bar.component";
import { DemoJsToast } from "../components/demos/demo-js-toast.component";
import { COMPONENT_DOCS } from "../data/component-registry";

interface ShowcaseSection {
  id: string;
  title: string;
  slug: string;
  demo: Type<unknown>;
  inputs?: Record<string, unknown>;
}

@Component({
  selector: "pg-home-view",
  standalone: true,
  imports: [JsNavItem, JsPanel, JsPanelNav, JsTitleBar, NgComponentOutlet],
  template: `
    <div class="site-container pg-home">
      <js-title-bar
        [headingLevel]="1"
        title="js-components-angular Playground"
        subTitle="Living Documentation & All-in-One Interactive Showcase (25 Components)"
        description="Explore every @steelmasterj/js-components-angular standalone primitive on one page below, or open any dedicated component page for its full API reference, accessibility notes, and variation suite."
        background="#ffffff"
        [buttons]="heroButtons"
      />

      <js-panel
        id="directory"
        as="section"
        [headingLevel]="2"
        title="Component Directory (All 25 Exports)"
        icon="list-ul"
        [scroll]="false"
        height="auto"
      >
        <js-panel-nav
          ariaLabel="Component directory"
          [search]="true"
          [grouped]="true"
          groupBy="category"
          [groupLabelShowCount]="true"
          layout="cols-3"
          itemUnits="components"
          [items]="directoryItems"
        />
      </js-panel>

      @for (sec of sections; track sec.id) {
        <section class="pg-section" [attr.aria-labelledby]="sec.id">
          <div class="pg-section__header">
            <h2 [id]="sec.id">{{ sec.title }}</h2>
            <js-nav-item
              size="xs"
              theme="lightblue"
              [item]="{
                label: 'API & Full Docs',
                arrow: true,
                link: '/components/' + sec.slug
              }"
            />
          </div>
          <ng-container *ngComponentOutlet="sec.demo; inputs: sec.inputs" />
        </section>
      }
    </div>
  `,
  styles: `
    .pg-home {
      display: flex;
      flex-direction: column;
      gap: var(--site-section-gap);
    }

    .pg-section {
      background: var(--js-color-surface);
      border: 1px solid var(--js-color-border);
      border-radius: var(--js-radius-lg);
      padding: clamp(1rem, 2.5vw, 1.5rem);
      min-width: 0;
    }

    .pg-section__header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--js-space-3);
      margin-bottom: var(--js-space-4);
    }

    .pg-section__header > h2 {
      margin: 0;
      font-size: 1.15rem;
    }
  `,
})
export class HomeViewComponent {
  readonly heroButtons: JsNavItemData[] = [
    {
      label: "Browse Directory",
      icon: "search",
      theme: "lightblue",
      route: "#directory",
    },
    {
      label: "JsNavItem Docs",
      arrow: true,
      theme: "blue",
      link: "/components/js-nav-item",
    },
  ];

  readonly directoryItems: JsNavItemData[] = COMPONENT_DOCS.map((doc) => ({
    category: doc.categoryLabel,
    label: doc.name,
    subLabel: doc.summary,
    icon: doc.icon,
    arrow: true,
    link: `/components/${doc.slug}`,
  }));

  readonly sections: ShowcaseSection[] = [
    { id: "navitem-heading", title: "1. JsNavItem (Core Component & Composed Sub-Items)", slug: "js-nav-item", demo: DemoJsNavItem },
    { id: "btnsplit-heading", title: "2. JsBtnSplit (Split Button Groups — Grow Modes, Spaced Pills & Dropdowns)", slug: "js-btn-split", demo: DemoJsBtnSplit },
    { id: "navlist-heading", title: "3. JsNavList (Headers, Semantic Dividers & Nested Submenus)", slug: "js-nav-list", demo: DemoJsNavList },
    { id: "drop-heading", title: "4. JsDrop (Triggered Popovers w/ Viewport Flip & Tabbed Menus)", slug: "js-drop", demo: DemoJsDrop },
    { id: "panelnavitem-heading", title: "5. JsPanelNavItem (Wrapper Delegating to JsNavItem + dropPos)", slug: "js-panel-nav-item", demo: DemoJsPanelNavItem },
    { id: "titlebar-heading", title: "6. JsTitleBar (Breadcrumbs, Configurable Heading & Docked Banner)", slug: "js-title-bar", demo: DemoJsTitleBar },
    { id: "panel-heading", title: "7. JsPanel (Semantic Landmarks, Scroll Nudges & Hero Zoom Card)", slug: "js-panel", demo: DemoJsPanel },
    { id: "panelnav-heading", title: "8. JsPanelNav (Live Search + <output> Count, Grouping & Load All)", slug: "js-panel-nav", demo: DemoJsPanelNav },
    { id: "table-heading", title: "9. JsTable (Semantic Caption & Scope Headers, Sticky Column & Themes)", slug: "js-table", demo: DemoJsTable },
    { id: "input-heading", title: "10. JsInput (Text, Select Combobox, Autocomplete, Floating Label & CVA)", slug: "js-input", demo: DemoJsInput },
    { id: "checkbox-heading", title: "11. JsInputCheckbox (Semantic <fieldset>/<legend> Groups & Boolean Mode)", slug: "js-input-checkbox", demo: DemoJsInputCheckbox },
    { id: "radio-heading", title: "12. JsInputRadio (Radio Group & Accessible Swatch Dots)", slug: "js-input-radio", demo: DemoJsInputRadio },
    { id: "form-heading", title: "13. JsForm (Multi-Step Wizard, JsAlert Validation Summary & Conditional Fields)", slug: "js-form", demo: DemoJsForm, inputs: { full: false } },
    { id: "modal-heading", title: "14. JsModal (Sizes, Focus Trap, Escape & Footer Slots)", slug: "js-modal", demo: DemoJsModal },
    { id: "md-heading", title: "15. JsMarkdown (Inline Formatting, Accessible Tags & XSS Safety)", slug: "js-markdown", demo: DemoJsMarkdown },
    { id: "tabs-heading", title: "16. JsTabs (Themes, Sizes, Alignments, Keyboard Arrows & Disabled)", slug: "js-tabs", demo: DemoJsTabs },
    { id: "icons-heading", title: "17. JsIcon (Built-in Chrome & Projected Custom SVGs)", slug: "js-icon", demo: DemoJsIcon },
    { id: "alert-heading", title: "18. JsAlert (Semantic States, Distinct SVG Icons, Variants & Dismissible)", slug: "js-alert", demo: DemoJsAlert },
    { id: "toast-heading", title: "19. JsToast (JsToastService DI Queue & Declarative Snackbar)", slug: "js-toast", demo: DemoJsToast },
    { id: "accordion-heading", title: "20. JsAccordion (Bordered & Separated Variants, Multi-Expand & Dark Theme)", slug: "js-accordion", demo: DemoJsAccordion },
  ];
}
