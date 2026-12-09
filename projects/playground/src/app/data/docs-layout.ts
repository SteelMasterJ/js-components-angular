import { DemoJsAccordion } from "../components/demos/demo-js-accordion.component";
import { DemoJsPanelNav } from "../components/demos/demo-js-panel-nav.component";
import { DemoJsPanel } from "../components/demos/demo-js-panel.component";
import { DemoJsTable } from "../components/demos/demo-js-table.component";
import { DemoJsTitleBar } from "../components/demos/demo-js-title-bar.component";
import type { ComponentDocEntry } from "./docs-types";

export const layoutDocs: ComponentDocEntry[] = [
  {
    name: "JsPanel",
    selector: "js-panel",
    slug: "js-panel",
    category: "layout",
    categoryLabel: "Layout & Data",
    icon: "table-cells",
    summary: "Semantic card container with hero background zoom, scroll nudges, and footer slots.",
    description:
      "Flexible surface container supporting configurable landmarks (section/article/div/aside), headingLevel, ResizeObserver scroll nudges, hero image zoom, primary actions, and grid column spanning.",
    importSnippet: `import { JsPanel } from '@steelmasterj/js-components-angular';`,
    usageSnippet: `<js-panel as="section" [headingLevel]="2" title="Summary" height="auto" [scroll]="false">\n  <p>Panel content</p>\n</js-panel>`,
    accessibilityNotes: [
      "Links container aria-labelledby to the configurable heading element.",
      "Scrollable content exposes tabindex='0' and role='region' for keyboard scrolling (Axe scrollable-region-focusable).",
      "Hero background zoom automatically disables under prefers-reduced-motion: reduce.",
    ],
    inputs: [
      { name: "as", type: "'section' | 'article' | 'div' | 'aside'", defaultVal: "'section'", description: "Semantic container element." },
      { name: "headingLevel", type: "1..6", defaultVal: "2", description: "Heading tag level for title." },
      { name: "title / icon / img", type: "string", defaultVal: "''", description: "Header title and media." },
      { name: "height / scroll / scrollHint", type: "JsPanelHeight / boolean", defaultVal: "'md' / true / true", description: "Scroll region height and nudge buttons." },
      { name: "backgroundImage / backgroundImageZoom", type: "string / boolean", defaultVal: "'' / false", description: "Hero image backdrop with hover zoom." },
      { name: "primaryAction / caption / footer", type: "object | null", defaultVal: "null", description: "Overlay action, pill caption, and footer bar." },
      { name: "span", type: "string | number", defaultVal: "'1'", description: "CSS Grid column span on host element." },
    ],
    outputs: [{ name: "actionClick", payload: "JsNavItemClickEvent", description: "Emitted when primaryAction is clicked." }],
    slots: [
      { name: "default", description: "Main panel body content." },
      { name: "[js-above] / [js-header] / [js-icon] / [js-header-left] / [js-header-right] / [js-sub-actions] / [js-footer]", description: "Named projection slots (also available via jsSlot)." },
    ],
    demoComponent: DemoJsPanel,
  },
  {
    name: "JsAccordion",
    selector: "js-accordion",
    slug: "js-accordion",
    category: "layout",
    categoryLabel: "Layout & Data",
    icon: "chevron-down",
    summary: "WAI-ARIA disclosure accordion with single/multiple expand and keyboard navigation.",
    description:
      "Collapsible vertical panels with configurable heading levels, bordered/separated/flush variants, light/dark themes, badges, and ArrowUp/ArrowDown/Home/End focus control.",
    importSnippet: `import { JsAccordion } from '@steelmasterj/js-components-angular';`,
    usageSnippet: `<js-accordion [(value)]="openId" [items]="sections" variant="bordered" />`,
    accessibilityNotes: [
      "Wraps native <button aria-expanded aria-controls> inside semantic heading tags (h1-h6).",
      "Each panel renders role='region' linked via aria-labelledby.",
      "ArrowUp, ArrowDown, Home, and End move focus across enabled triggers.",
    ],
    inputs: [
      { name: "items", type: "JsAccordionItem[]", defaultVal: "[]", description: "Disclosure panel definitions." },
      { name: "value (model)", type: "JsAccordionValue", defaultVal: "undefined", description: "Controlled open key(s) via [(value)]." },
      { name: "multiple / collapsible", type: "boolean", defaultVal: "false / true", description: "Single vs multi-open and collapse behavior." },
      { name: "headingLevel", type: "1..6", defaultVal: "3", description: "Heading tag level wrapping triggers." },
      { name: "variant / size / theme / chevronPosition", type: "string", defaultVal: "'bordered' / 'md' / 'light' / 'right'", description: "Visual presentation options." },
    ],
    outputs: [
      { name: "accordionChange", payload: "JsAccordionChangeEvent", description: "Emitted with next value and openKeys." },
      { name: "itemToggle / itemOpen / itemClose", payload: "JsAccordionToggleEvent / JsAccordionStateEvent", description: "Granular disclosure events." },
    ],
    slots: [
      { name: "jsSlot='item-icon' / 'item-label' / 'chevron'", description: "Trigger customization templates." },
      { name: "jsSlot='item-<id>' / 'item<index>' / 'panel'", description: "Panel body templates ({ item, index, open, toggle })." },
    ],
    demoComponent: DemoJsAccordion,
  },
  {
    name: "JsPanelNav",
    selector: "js-panel-nav",
    slug: "js-panel-nav",
    category: "layout",
    categoryLabel: "Layout & Data",
    icon: "search",
    summary: "Searchable, groupable navigation grid/list with live count and Load All limit.",
    description:
      "Renders responsive CSS Grid or Flexbox navigation collections with live search filtering, view switcher, grouping, and automatic JsPanel scroll refresh via JS_PANEL_REFRESH_SCROLL.",
    importSnippet: `import { JsPanelNav } from '@steelmasterj/js-components-angular';`,
    usageSnippet: `<js-panel-nav [search]="true" [grouped]="true" layout="cols-3" [items]="items" />`,
    accessibilityNotes: [
      "Wrapped in a semantic <nav> landmark with customizable ariaLabel.",
      "Search count renders in <output aria-live='polite'> bound to the search input ID.",
      "Multi-column grids collapse gracefully to 2 columns (<=768px) and 1 column (<=520px).",
    ],
    inputs: [
      { name: "items", type: "JsNavItemData[]", defaultVal: "[]", description: "Navigation entries, headers, dividers, or splits." },
      { name: "search / searchMinCount / searchableProperties", type: "boolean / number / string[]", defaultVal: "false / 2 / [...]", description: "Live client-side search configuration." },
      { name: "menu / menuConfig", type: "boolean / JsPanelNavMenuConfigItem[]", defaultVal: "false / list+grid", description: "Layout switcher toolbar." },
      { name: "grouped / groupBy / groupLabelShowCount", type: "boolean / string / boolean", defaultVal: "false / 'group' / false", description: "Section grouping options." },
      { name: "layout / layoutGap / itemsLimit", type: "JsPanelNavLayout / string / number", defaultVal: "'cols-auto' / 'md' / null", description: "Grid/flex layout and Load All pagination." },
    ],
    outputs: [
      { name: "itemClick / itemSelect", payload: "JsNavItemClickEvent / JsNavSelectEvent", description: "Emitted on item activation." },
      { name: "searchChange", payload: "string", description: "Emitted as search query changes." },
      { name: "configChange", payload: "JsPanelNavConfig", description: "Emitted when layout view mode changes." },
    ],
    slots: [{ name: "[js-empty] / jsSlot='empty'", description: "Custom zero-results state." }],
    demoComponent: DemoJsPanelNav,
  },
  {
    name: "JsTitleBar",
    selector: "js-title-bar",
    slug: "js-title-bar",
    category: "layout",
    categoryLabel: "Layout & Data",
    icon: "info-circle",
    summary: "Semantic page header with breadcrumbs, heading level, dropdown switcher, and banner.",
    description:
      "Standardizes page headers with accessible breadcrumb trails, Router-aware links, responsive actions, optional dropdown title switcher, and docked status banners.",
    importSnippet: `import { JsTitleBar } from '@steelmasterj/js-components-angular';`,
    usageSnippet: `<js-title-bar [headingLevel]="1" title="Workspace" [crumbs]="crumbs" [buttons]="actions" />`,
    accessibilityNotes: [
      "Uses <header> and <nav aria-label='Breadcrumb'><ol> with aria-current='page' on the final crumb.",
      "Configurable headingLevel prevents duplicate <h1> landmarks when embedded inside sections.",
    ],
    inputs: [
      { name: "headingLevel", type: "1..6", defaultVal: "1", description: "Semantic heading tag level." },
      { name: "title / subTitle / description", type: "string", defaultVal: "''", description: "Primary heading, subtitle, and intro copy." },
      { name: "crumbs", type: "JsTitleBarCrumb[]", defaultVal: "[]", description: "Breadcrumb links." },
      { name: "buttons / bannerButtons", type: "JsNavItemData[]", defaultVal: "[]", description: "Page action and banner action buttons." },
      { name: "bannerLabel / bannerIcon / bannerBackground", type: "string", defaultVal: "''", description: "Optional status banner bar." },
      { name: "drop / dark", type: "JsNavItemData[] / boolean", defaultVal: "[] / false", description: "Dropdown title switcher and dark surface mode." },
    ],
    outputs: [],
    slots: [
      { name: "default", description: "Extra content below the header." },
      { name: "[js-icon] / [js-actions] / [js-banner-icon]", description: "Custom icon, actions bar, and banner icon." },
    ],
    demoComponent: DemoJsTitleBar,
  },
  {
    name: "JsTable",
    selector: "js-table",
    slug: "js-table",
    category: "layout",
    categoryLabel: "Layout & Data",
    icon: "table-cells",
    summary: "Semantic data table with caption, scope headers, sticky columns, and cell templates.",
    description:
      "Renders accessible data tables with keyboard-focusable horizontal scrolling, sticky left/right columns, cell themes, interactive links/buttons, and dynamic components.",
    importSnippet: `import { JsTable } from '@steelmasterj/js-components-angular';`,
    usageSnippet: `<js-table caption="Metrics" [rows]="rows" [striped]="true" [hover]="true" (cellClick)="onCell($event)" />`,
    accessibilityNotes: [
      "Uses native <table>, <caption>, <th scope='col'>, and <th scope='row'>.",
      "Scrollable container sets role='region', aria-label, and tabindex='0' for keyboard scrolling.",
    ],
    inputs: [
      { name: "rows", type: "JsTableRow[]", defaultVal: "[]", description: "2D array of string/number or JsTableCellObject cells." },
      { name: "caption / ariaLabel", type: "string", defaultVal: "'' / 'Data table'", description: "Visible table caption and accessible region label." },
      { name: "headerRowCount / headerColCount", type: "number", defaultVal: "1 / 0", description: "Number of thead rows and row-header columns." },
      { name: "leftColSticky / rightColSticky / scroll", type: "boolean", defaultVal: "false / false / true", description: "Sticky columns and horizontal scroll wrapper." },
      { name: "striped / hover / hLines / vLines / dark / padding", type: "boolean / string", defaultVal: "false / false / true / false / false / 'md'", description: "Visual presentation options." },
    ],
    outputs: [{ name: "cellClick", payload: "JsTableCellClickEvent", description: "Emitted when an interactive button cell is clicked." }],
    slots: [
      { name: "jsSlot='header-cell'", description: "Custom header cell template ({ cell, rowIndex, colIndex })." },
      { name: "jsSlot='cell'", description: "Custom body cell template ({ cell, rowIndex, colIndex })." },
    ],
    demoComponent: DemoJsTable,
  },
];
