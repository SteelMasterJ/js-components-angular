# `@steelmasterj/js-components-angular`

A lightweight, WCAG 2.1 AA accessible, responsive **Angular 21+** component library built with **standalone `OnPush` signal components** and pure vanilla CSS — a full 25-component parity counterpart to [`@steelmasterj/js-components`](https://github.com/SteelMasterJ/js-components) for Vue 3.

## Highlights

- **25 production-ready standalone Angular components** covering buttons/navigation, dropdowns, modals, tabs, panels, accordions, data tables, feedback alerts/toasts, and multi-step forms.
- **Modern Angular 21+ architecture**: signal `input()` / `model()` / `output()`, `ChangeDetectionStrategy.OnPush`, `ViewEncapsulation.Emulated`, zero `::ng-deep`, zero `!important`, and zero `@angular/cdk` dependency.
- **Zero styling lock-in**: pure vanilla CSS with `--js-*` custom properties (no Sass, Bootstrap, or Tailwind), built-in minimal inline SVG chrome icons (no FontAwesome), and optional `@angular/router` support via `inject(Router, { optional: true })`.
- **Dual Forms Support**: `JsInput`, `JsInputCheckbox`, and `JsInputRadio` work seamlessly with signal `[(value)]` two-way binding **and** Angular Forms (`FormControl`, `formControlName`, `[(ngModel)]`) via `ControlValueAccessor`.
- **Accessible by default (WCAG 2.1 AA)**: semantic HTML landmarks, keyboard navigation (`Escape`, `Tab` focus traps, roving `tabindex`, arrow keys), ARIA combobox/listbox/dialog/tablist patterns, accessible touch targets, and `prefers-reduced-motion` support.
- **Responsive & SSR-safe**: fluid layouts down to 320px viewports with viewport-aware dropdown flipping and `isPlatformBrowser`-guarded DOM listeners and portal attachment.
- **Tree-shakeable Angular Package Format (APF)**: import individual components using either concise names (`JsPanel`, `JsNavItem`) or `Component`-suffixed aliases (`JsPanelComponent`, `JsNavItemComponent`), or spread `JS_COMPONENTS`.

---

## Installation

```bash
npm install @steelmasterj/js-components-angular
```

### Peer Dependencies

- `@angular/core` `>=21.0.0` (required)
- `@angular/common` `>=21.0.0` (required)
- `@angular/forms` `>=21.0.0` (required for `ControlValueAccessor` integration)
- `@angular/router` `>=21.0.0` (optional at runtime — link components inject `Router` optionally and fall back cleanly to native `<a>` elements when `provideRouter` is not configured)
- `rxjs` `^7.4.0`

> **Tip — Testing locally in another project:** Build the APF distribution first (`npm run build`), then install from `./dist/js-components-angular`:
> ```bash
> npm install ../js-components-angular/dist/js-components-angular
> ```

---

## Quick Start

Import the library stylesheet once in your global stylesheet (`src/styles.css`) or `angular.json` `styles` array, then import components directly into your standalone components.

### 1. Import Stylesheet

```css
/* src/styles.css */
@import "@steelmasterj/js-components-angular/style.css";
```

*(You can also import `@steelmasterj/js-components-angular/styles/tokens.css` or `@steelmasterj/js-components-angular/styles/base.css` individually if needed.)*

### 2. Tree-Shakeable Standalone Imports (Recommended)

```ts
import { Component, signal } from "@angular/core";
import { JsPanel, JsNavItem, JsInput } from "@steelmasterj/js-components-angular";

@Component({
  selector: "app-quick-actions",
  standalone: true,
  imports: [JsPanel, JsNavItem, JsInput],
  template: `
    <js-panel title="Quick Actions" [headingLevel]="2">
      <js-nav-item
        theme="blue"
        [item]="{ label: 'Create Project', icon: 'check', button: 'button' }"
        (itemClick)="onCreate()"
      />
      <js-input
        [(value)]="projectName"
        label="Project Name"
        placeholder="Enter a name"
        hint="Visible to team members."
      />
    </js-panel>
  `,
})
export class QuickActionsComponent {
  readonly projectName = signal("");

  onCreate(): void {
    console.log("Creating:", this.projectName());
  }
}
```

### 3. Using Reactive Forms (`ControlValueAccessor`)

`JsInput`, `JsInputCheckbox`, and `JsInputRadio` implement `ControlValueAccessor`, so they plug directly into Reactive Forms and Template-Driven Forms:

```ts
import { Component } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import {
  JsInput,
  JsInputCheckbox,
  JsInputRadio,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "app-profile-form",
  standalone: true,
  imports: [ReactiveFormsModule, JsInput, JsInputCheckbox, JsInputRadio],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <js-input
        formControlName="email"
        type="email"
        label="Work Email"
        [invalid]="form.controls.email.invalid && form.controls.email.touched"
        [error]="form.controls.email.invalid && form.controls.email.touched ? 'Enter a valid email.' : ''"
      />
      <js-input-radio
        formControlName="plan"
        label="Plan"
        [items]="[
          { label: 'Starter', value: 'starter' },
          { label: 'Pro', value: 'pro' }
        ]"
      />
      <js-input-checkbox
        formControlName="terms"
        label="I accept the terms of service"
      />
      <button type="submit">Save</button>
    </form>
  `,
})
export class ProfileFormComponent {
  readonly form = new FormGroup({
    email: new FormControl("", { nonNullable: true, validators: [Validators.required, Validators.email] }),
    plan: new FormControl("starter", { nonNullable: true }),
    terms: new FormControl(false, { nonNullable: true }),
  });

  submit(): void {
    if (this.form.valid) {
      console.log(this.form.getRawValue());
    }
  }
}
```

### 4. Convenience Barrel & Suffixed Aliases

Every component is exported under both its concise name (`JsNavItem`) and Angular-suffixed alias (`JsNavItemComponent`). You can also import all 25 components at once via `JS_COMPONENTS`:

```ts
import { JS_COMPONENTS, JsSlotDirective } from "@steelmasterj/js-components-angular";

@Component({
  standalone: true,
  imports: [...JS_COMPONENTS, JsSlotDirective],
  template: `...`,
})
export class DemoComponent {}
```

---

## Programmatic Toasts (`JsToastService`)

Mount `<js-toast />` once in your root layout, then inject `JsToastService` (`providedIn: 'root'`) anywhere in your app:

```ts
import { Component, inject } from "@angular/core";
import { JsToast, JsToastService } from "@steelmasterj/js-components-angular";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [JsToast],
  template: `
    <button type="button" (click)="notify()">Save</button>
    <js-toast position="top-right" />
  `,
})
export class AppComponent {
  private readonly toast = inject(JsToastService);

  notify(): void {
    this.toast.success("Changes saved!", { title: "Saved" });
    // Also available:
    // this.toast.info("Syncing...", { duration: 4000 });
    // this.toast.warning("Unsaved changes");
    // this.toast.danger("Connection lost", { duration: 0 }); // persistent until dismissed
    // this.toast.dismiss(id);
    // this.toast.clear();
  }
}
```

---

## Content Projection & Scoped Slots (`JsSlotDirective`)

Components support **hybrid content projection**:

- **Simple named slots** via standard `<ng-content select="[js-...]">` attributes (`js-icon`, `js-header`, `js-footer`, `js-actions`, `js-close-icon`, `js-prefix`, `js-suffix`, `js-above`, `js-header-left`, `js-header-right`, `js-sub-actions`, `js-banner-icon`, `js-empty`, etc.).
- **Scoped, repeated, and dynamic slots** via `JsSlotDirective` (`ng-template[jsSlot="..."]`), such as `jsSlot="tab-label"`, `jsSlot="panel"`, `jsSlot="item"`, `jsSlot="header-cell"`, `jsSlot="cell"`, `jsSlot="trigger"`, `jsSlot="dropdown"`, `jsSlot="tab-<id>"`, and `jsSlot="item-<id>"`.

```html
<js-tabs [items]="tabs" [(value)]="activeTab">
  <ng-template jsSlot="tab-label" let-item>
    <strong>{{ item.label }}</strong>
  </ng-template>
  <ng-template jsSlot="tab-overview">
    <p>Custom overview panel content.</p>
  </ng-template>
</js-tabs>
```

---

## Theming with CSS Custom Properties

All components consume `--js-*` design tokens defined in `@steelmasterj/js-components-angular/style.css`. Override any subset in your own global stylesheet after importing the library CSS:

```css
:root {
  /* Brand & surface palette (maintain >= 4.5:1 text contrast for WCAG AA) */
  --js-color-primary: #1d6f90;
  --js-color-primary-hover: #14526b;
  --js-color-primary-soft: #e6f3f8;
  --js-color-primary-text: #ffffff;

  --js-color-surface: #ffffff;
  --js-color-surface-alt: #f5f7f9;
  --js-color-surface-hover: #e9eff4;
  --js-color-surface-dark: #25282c;
  --js-color-surface-dark-hover: #363b42;

  --js-color-text: #1f2933;
  --js-color-text-muted: #52606d;
  --js-color-text-inverse: #ffffff;
  --js-color-text-inverse-muted: #d1d9e0;

  --js-color-border: #d0d7de;
  --js-color-border-strong: #8c959f;

  /* Semantic accents */
  --js-color-info: #1d6f90;
  --js-color-success: #1e7e34;
  --js-color-warning: #f5c518;
  --js-color-orange: #a64b00;
  --js-color-danger: #c5221f;
  --js-color-purple: #7b3896;

  /* Z-index layers */
  --js-z-modal: 1000;
  --js-z-toast: 1100;

  /* Focus ring */
  --js-color-focus: #005fcc;
  --js-focus-ring: 2px solid var(--js-color-focus);
  --js-focus-offset: 2px;

  /* Typography, spacing, radii & motion */
  --js-font-family: inherit;
  --js-radius-sm: 0.25rem;
  --js-radius-md: 0.5rem;
  --js-radius-lg: 0.875rem;
  --js-radius-pill: 9999px;
  --js-transition-fast: 150ms ease;
  --js-transition-base: 220ms ease;
  --js-touch-min: 2.25rem;
}
```

Touch targets automatically expand (`--js-touch-min: 2.75rem`) on `@media (pointer: coarse)`, and transitions disable automatically under `@media (prefers-reduced-motion: reduce)`.

---

## Icons & Custom SVGs

`JsIcon` includes a minimal set of stroke-based inline SVG icons for component chrome so the library requires zero external icon packages.

| Category | Built-In `JsIcon` Names |
| :--- | :--- |
| **Directional** | `chevron-down`, `chevron-up`, `chevron-left`, `chevron-right`, `angle-down`, `angle-up`, `angle-left`, `angle-right`, `caret-down`, `caret-right` |
| **Actions & UI** | `close`, `times`, `search`, `check`, `external`, `external-link-square-alt`, `ellipsis-vertical`, `spinner` |
| **Status & Views** | `alert`, `triangle-exclamation`, `warning-triangle`, `info-circle`, `check-circle`, `danger-circle`, `x-circle`, `bell`, `list-ul`, `table-cells` |

Pass any inline `<svg>` into `<js-icon>` or into component icon projection slots (`[js-icon]`, `[js-action]`, `[js-notify-icon]`, `[js-close-icon]`, `[js-banner-icon]`):

```html
<js-nav-item [item]="{ label: 'Starred', button: 'button' }">
  <svg js-icon viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l6.91-1.01z" />
  </svg>
</js-nav-item>
```

---

## Component Reference (25 Components)

> Coming from Vue's `@steelmasterj/js-components`? See [docs/vue-angular-parity.md](./docs/vue-angular-parity.md) for the exact side-by-side mapping of props, models, collision-free outputs, and slots.

### Foundation & Feedback

| Component | Selector | Key Inputs / Models | Outputs | Slots / Projection |
| :--- | :--- | :--- | :--- | :--- |
| **`JsIcon`** | `js-icon` | `name`, `iconClass`, `color`, `label`, `spin` | — | default `<ng-content>` |
| **`JsMarkdown`** | `js-markdown` | `val`, `parse`, `showTitle`, `textTestId` | — | — |
| **`JsAlert`** | `js-alert` | `[(open)]`, `type`, `variant`, `theme`, `size`, `title`, `message`, `icon`, `hideIcon`, `dismissible`, `closeLabel`, `parseMarkdown`, `role`, `ariaLive` | `dismiss` | default, `[js-title]`, `[js-icon]`, `[js-actions]`, `[js-close-icon]` |
| **`JsToast`** | `js-toast` | `[(open)]`, `[(items)]`, `type`, `title`, `message`, `variant`, `icon`, `hideIcon`, `actionLabel`, `parseMarkdown`, `position`, `duration`, `autoDismiss`, `dismissible`, `pauseOnHover`, `showProgress`, `maxVisible`, `theme`, `ariaLabel`, `closeLabel`, `teleportTo`, `disableTeleport` | `dismiss`, `toastAction` | default, `[js-actions]`, `jsSlot="actions"` |
| **`JsModal`** | `js-modal` | `[(open)]`, `title`, `ariaLabel`, `headingLevel`, `size`, `closeOnBackdrop`, `closeOnEsc`, `hideClose`, `closeLabel`, `component`, `componentProps`, `teleportTo`, `disableTeleport` | `opened`, `closed` | default, `[js-header]`, `[js-footer]`, `[js-close-icon]`, `jsSlot="header"`, `jsSlot="footer"` |
| **`JsTabs`** | `js-tabs` | `items`, `[(value)]`, `size`, `theme`, `align`, `parseMarkdown`, `ariaLabel` | `tabChange` | `jsSlot="tab-icon"`, `jsSlot="tab-label"`, `jsSlot="tab-<id>"`, `jsSlot="tab<index>"`, `jsSlot="panel"` |

### Navigation & Menus

| Component | Selector | Key Inputs / Models | Outputs | Slots / Projection |
| :--- | :--- | :--- | :--- | :--- |
| **`JsNavItem`** | `js-nav-item` | `item` *(required)*, `size`, `active`, `child`, `itemRole`, `disabled`, `block`, `wrap`, `wrapLabel`, `wrapSubLabel`, `inset`, `circle`, `thumb`, `theme`, `parseMarkdown`, `dropRight`, `dropTabs`, `dropTabSelected`, `dropSize`, `dropTheme`, `notifyColor` | `itemClick`, `dropdownToggle` | default, `[js-tags]`, `[js-icon]`, `[js-notify-icon]`, `[js-action]`, `jsSlot="dropdown"` |
| **`JsNavItemActions`** | `js-nav-item-actions` | `item` *(required)* | — | default |
| **`JsNavItemIcon`** | `js-nav-item-icon` | `item` *(required)*, `circle`, `thumb` | — | default |
| **`JsNavItemLabels`** | `js-nav-item-labels` | `item` *(required)*, `parseMarkdown`, `wrap`, `wrapLabel`, `wrapSubLabel` | — | — |
| **`JsNavItemNotify`** | `js-nav-item-notify` | `item` *(required)*, `notifyColor`, `live` | — | `[js-icon]` |
| **`JsNavItemTags`** | `js-nav-item-tags` | `item` *(required)* | — | — |
| **`JsPanelNavItem`** | `js-panel-nav-item` | All `JsNavItem` inputs + `dropPos` (`bl`, `br`, `tl`, `tr`, `l`, `r`) | `itemClick`, `dropdownToggle` | default, `[js-tags]`, `[js-icon]`, `[js-notify-icon]`, `[js-action]`, `jsSlot="dropdown"` |
| **`JsBtnSplit`** | `js-btn-split` | `items`, `ariaLabel`, `size`, `grow`, `parseMarkdown`, `circle`, `thumb`, `spaced`, `theme`, `dropSize`, `dropTheme`, `dropRight` | `itemClick`, `dropdownToggle` | — |
| **`JsNavList`** | `js-nav-list` | `items`, `size`, `dropSize`, `parseMarkdown`, `theme`, `menu`, `scrollable`, `ariaLabel` | `itemSelect`, `itemClick` | `jsSlot="item"` |
| **`JsDrop`** | `js-drop` | `items`, `component`, `componentProps`, `triggerLabel`, `triggerIcon`, `[(open)]`, `right`, `tabs`, `tabSelected`, `size`, `theme`, `parseMarkdown`, `closeOnSelect`, `ariaLabel` | `opened`, `closed`, `itemSelect`, `tabChange` | default, `jsSlot="trigger"` |

### Layout & Data Display

| Component | Selector | Key Inputs / Models | Outputs | Slots / Projection |
| :--- | :--- | :--- | :--- | :--- |
| **`JsPanel`** | `js-panel` | `as`, `headingLevel`, `title`, `titleTestId`, `titleDark`, `titleSize`, `aboveNote`, `banner`, `bannerDark`, `notify`, `notifyDark`, `footer`, `icon`, `img`, `imgAlt`, `titleBackgroundTransparent`, `parseMarkdown`, `height`, `scroll`, `compact`, `scrollbars`, `scrollHint`, `backgroundImage`, `backgroundImagePadded`, `backgroundImageCentered`, `backgroundImageShadeTop`, `backgroundImageZoom`, `backgroundColor`, `backgroundImageSize`, `backgroundPositionLeft`, `backgroundPositionRight`, `primaryAction`, `primaryActionHover`, `primaryActionCoverLink`, `caption`, `span` | `actionClick` | default, `[js-above]`, `[js-header]`, `[js-icon]`, `[js-header-left]`, `[js-header-right]`, `[js-sub-actions]`, `[js-footer]` |
| **`JsAccordion`** | `js-accordion` | `items`, `[(value)]`, `multiple`, `collapsible`, `headingLevel`, `variant`, `size`, `theme`, `chevronPosition`, `parseMarkdown`, `ariaLabel` | `accordionChange`, `itemToggle`, `itemOpen`, `itemClose` | `jsSlot="item-icon"`, `jsSlot="item-label"`, `jsSlot="chevron"`, `jsSlot="item-<id>"`, `jsSlot="item<index>"`, `jsSlot="panel"` |
| **`JsPanelNav`** | `js-panel-nav` | `ariaLabel`, `menu`, `menuConfig`, `grouped`, `search`, `searchMinCount`, `searchableProperties`, `columns`, `itemUnits`, `items`, `itemsLimit`, `loadAllLabel`, `parseMarkdown`, `groupBy`, `groupLabelsHidden`, `groupLabelsLeft`, `groupLabelShowCount`, `grid`, `layout`, `layoutGap`, `emptySize`, `layoutRight`, `layoutCompact`, `size`, `theme`, `circle`, `thumb`, `splitGrow`, `dropRight`, `dropTabs`, `dropSize`, `dropTheme` | `itemClick`, `itemSelect`, `searchChange`, `configChange` | `[js-empty]`, `jsSlot="empty"` |
| **`JsTitleBar`** | `js-title-bar` | `headingLevel`, `title`, `subTitle`, `label`, `subLabel`, `icon`, `description`, `img`, `imgAlt`, `background`, `buttons`, `bannerLabel`, `bannerButtons`, `bannerBackground`, `bannerBackgroundDark`, `bannerIcon`, `buttonSize`, `parseMarkdown`, `crumbs`, `drop`, `dropTabs`, `dropTabSelected`, `dropSize`, `dropTheme`, `dark` | — | default, `[js-icon]`, `[js-actions]`, `[js-banner-icon]` |
| **`JsTable`** | `js-table` | `caption`, `ariaLabel`, `rows`, `parseMarkdown`, `padding`, `headerRowCount`, `headerColCount`, `colWidths`, `leftColSticky`, `rightColSticky`, `scroll`, `striped`, `hover`, `hLines`, `vLines`, `dark`, `wrapHeaders` | `cellClick` | `jsSlot="header-cell"`, `jsSlot="cell"` |

### Forms & Inputs

| Component | Selector | Key Inputs / Models | Outputs | Slots / Projection |
| :--- | :--- | :--- | :--- | :--- |
| **`JsInput`** | `js-input` | `uid`, `[(value)]`, `type`, `step`, `rows`, `items`, `id`, `name`, `autocomplete`, `readonly`, `required`, `min`, `max`, `maxlength`, `inputmode`, `ariaLabel`, `label`, `labelTop`, `labelPlaceholder`, `placeholder`, `icon`, `iconColor`, `actionIcon`, `img`, `imgAlt`, `imgSize`, `hint`, `tip`, `invalid`, `error`, `errorIcon`, `size`, `disabled`, `autoFocus`, `labelWrap`, `theme`, `parseMarkdown`, `dropRight`, `dropSize`, `dropTheme`, `notifyCount`, `notifyTip`, `notifyLabel`, `notifyIcon`, `notifyUnits`, `notifyColor`, `searchableProperties` + **`ControlValueAccessor`** | `inputChange`, `optionSelect`, `inputFocus`, `inputBlur` | `[js-icon]`, `[js-prefix]`, `[js-suffix]`, `[js-action]` |
| **`JsInputCheckbox`** | `js-input-checkbox` | `uid`, `[(value)]`, `items`, `id`, `label`, `icon`, `iconColor`, `hint`, `tip`, `invalid`, `error`, `errorIcon`, `size`, `notifyCount`, `notifyTip`, `notifyLabel`, `notifyIcon`, `notifyUnits`, `notifyColor`, `disabled`, `labelWrap`, `layout`, `theme`, `parseMarkdown` + **`ControlValueAccessor`** | `checkboxChange` | `[js-icon]` |
| **`JsInputRadio`** | `js-input-radio` | `uid`, `[(value)]`, `name`, `dots`, `items`, `id`, `label`, `hint`, `tip`, `invalid`, `error`, `errorIcon`, `size`, `disabled`, `labelWrap`, `theme`, `parseMarkdown` + **`ControlValueAccessor`** | `radioChange` | — |
| **`JsForm`** | `js-form` | `[(schema)]` (`{ steps, items, buttons }`), `status`, `buttonsSticky`, `size`, `submitButtonLabel`, `nextButtonLabel`, `backButtonLabel`, `resetButtonLabel`, `resetButton`, `resetOnSubmit`, `novalidate`, `theme`, `parseMarkdown` | `formSubmit`, `formReset`, `stepChange`, `fieldChange`, `dismissStatus` | — |

---

## Local Development & Testing

```bash
# Install dependencies
npm install

# Start interactive component playground & living docs (projects/playground)
npm run dev

# Run full Vitest test suites (library + playground)
npm test

# Run only library or playground tests
npm run test:lib
npm run test:playground

# Build Angular Package Format (APF) library & styles into dist/js-components-angular
npm run build

# Build production playground app into dist/playground
npm run build:playground

# Inspect exact files included in the published npm tarball
npm run pack:check
```

---

## Versioning & Publishing to npm

Because `projects/js-components-angular/package.json` configures `"publishConfig": { "access": "public" }`, the built APF artifact in `dist/js-components-angular/` is ready to publish to **npmjs.com**.

### 1. Prepare & Bump the Version

1. Ensure your working tree is clean and tests/builds pass:
   ```bash
   git status
   npm test
   npm run build
   npm run pack:check
   ```
2. Update the version in `projects/js-components-angular/package.json` (and root `package.json`), commit, and push a matching `vX.Y.Z` tag:
   ```bash
   git tag v0.1.1
   git push --follow-tags
   ```

### 2. Publish to npm

#### Option A — Manual Publish from Your Terminal

```bash
npm login
npm test
npm run build
npm publish ./dist/js-components-angular --access public
```

#### Option B — Automated Publish via GitHub Actions

This repository includes [`.github/workflows/publish.yml`](./.github/workflows/publish.yml), which automatically runs `npm ci`, `npm test`, `npm run build`, and `npm publish ./dist/js-components-angular --provenance --access public` whenever you publish a **GitHub Release** (or trigger it manually from the **Actions** tab):

1. On [npmjs.com](https://www.npmjs.com/), create a **Granular Access Token** with **Read and write** permission for `@steelmasterj/js-components-angular`.
2. In GitHub, add it as repository secret `NPM_TOKEN` under **Settings → Secrets and variables → Actions**.
3. Create and publish a GitHub Release for your tag (e.g. `v0.1.0`).

---

## License

[MIT](./LICENSE) © 2026 Joseph Steel
