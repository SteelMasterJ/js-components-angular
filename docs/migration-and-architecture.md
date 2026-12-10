# Migration & Creation Record: `@steelmasterj/js-components-angular`

This document records the end-to-end creation of **`@steelmasterj/js-components-angular`**, an Angular 21+ 1:1 parity port of the Vue 3 component library [`@steelmasterj/js-components`](https://github.com/SteelMasterJ/js-components). It captures every architectural decision you made, the phased build process, the Angular-specific technical challenges solved along the way, and the final verification baseline.

For the side-by-side API mapping (props, `v-model` → signal `model()`, outputs, and slots), see [vue-angular-parity.md](./vue-angular-parity.md).

---

## 1. Project Goals & Non-Negotiable Guardrails

- **Full 25-Component Parity**: Port all 25 components from `@steelmasterj/js-components` to idiomatic, modern Angular without dropping features, accessibility guarantees, or theming tokens.
- **Dumb Presentational Architecture**: Every component accepts data via signal `input()`/`model()`, emits interactions via explicit typed `output()`, and exposes content projection/slots—with zero API calls, store access, or app business logic inside the library.
- **Zero Styling & UI-Framework Lock-in**: Pure vanilla CSS using `--js-*` custom properties and `.js-*` class prefixes. Zero `::ng-deep`, zero `!important`, zero Sass/Tailwind/Bootstrap/FontAwesome, and zero `@angular/cdk`.
- **WCAG 2.1 AA, 320px Responsive & SSR-Safe**: Semantic HTML landmarks, full keyboard navigation, `prefers-reduced-motion` support, coarse-pointer touch targets (`--js-touch-min`), and `isPlatformBrowser`-guarded DOM/window access.
- **Complete Repo Isolation**: The Vue reference repository (`js-components`) remained strictly read-only and untouched throughout.

---

## 2. Decisions You Made (Architectural Choices)

Every major design tradeoff was aligned upfront during the `/grill-me` design review and locked before implementation:

| # | Area | Your Decision | Rationale |
| :-: | :--- | :--- | :--- |
| **1** | **Angular & Tooling Baseline** | **Angular 21 LTS (`21.2.x`)**, TypeScript `~5.9.3`, `ng-packagr`, `@angular/build:unit-test` (Vitest + jsdom). | Compatible with local Node `v22.18.0` (Angular 22 requires `>=22.22.3`), modern standalone signal APIs, fast Vitest execution with no headless browser dependency. |
| **2** | **Package Identity & Dual Exports** | Publish as **`@steelmasterj/js-components-angular`** (MIT license, initial `0.1.0`, now `0.1.1`). Export **both** concise names (`JsNavItem`, `JsPanel`, …) **and** `Component`-suffixed aliases (`JsNavItemComponent`, `JsPanelComponent`, …), plus `JS_COMPONENTS` (readonly 25-component tuple) and kebab-case selectors (`js-nav-item`, `js-panel`, …). | Supports both concise Vue-parity imports and conventional Angular `*Component` naming while staying 100% tree-shakeable via Angular Package Format (APF). |
| **3** | **Two-Way Binding & Collision-Free Outputs** | Use signal `model()` (`[(value)]`, `[(open)]`, `[(schema)]`, `[(items)]`) and collision-free output names (`itemClick`, `itemSelect`, `dropdownToggle`, `tabChange`, `accordionChange`, `inputChange`, `formSubmit`, `opened`, `closed`, etc.) with typed payloads. | Prevents Angular template collisions and double-firing with native DOM events (`click`, `change`, `focus`, `blur`, `submit`, `reset`, `select`, `toggle`). |
| **4** | **Angular Forms Integration** | `JsInput`, `JsInputCheckbox`, and `JsInputRadio` support **both** signal `[(value)]` **and** `ControlValueAccessor` (Reactive Forms `FormControl`/`formControlName` + Template-Driven `[(ngModel)]`). `JsForm` remains a dumb schema-driven multi-step wizard. | Works naturally in signal-first Angular apps as well as standard Angular Forms apps without coupling `JsForm` to a specific form framework. |
| **5** | **Hybrid Content Projection** | Support direct `<ng-content>` attribute projection (`[js-icon]`, `[js-footer]`, `[js-header]`, `[js-actions]`, `[js-close-icon]`, etc.) **plus** `JsSlotDirective` (`ng-template[jsSlot="..."]`) for scoped, repeated, and dynamic slots (`tab-<id>`, `item-<id>`, `panel`, `cell`, `trigger`, `dropdown`). | Keeps simple static slots ergonomic like HTML while supporting Vue-style scoped/dynamic slot contexts where needed. |
| **6** | **Optional Router Support** | Inject Angular's `Router` optionally via `inject(Router, { optional: true })` (`@angular/router: ">=21.0.0"` in `peerDependencies`). | Link components (`JsNavItem`, `JsTitleBar`, etc.) integrate with Angular Router when configured and fall back cleanly to native `<a>` elements when no router is provided. |
| **7** | **Zero-Dependency Overlays** | Build an internal SSR-safe `JsPortalDirective` instead of pulling in `@angular/cdk`. | Keeps the library lightweight with zero external UI dependencies for `JsModal` and `JsToast` teleports. |
| **8** | **Programmatic Toasts** | Export **`JsToastService` ONLY** (`providedIn: 'root'`, signal-backed, pure DI). Explicitly **do not** export a module-level `toast` singleton. | Idiomatic Angular DI, cleanly testable per `TestBed`, and SSR-safe (no cross-request shared module state). |
| **9** | **CSS Encapsulation & Shared Styles** | Use `ViewEncapsulation.Emulated` with explicit `:host` layout rules and publish a single concatenated `./style.css` (`tokens.css` + `base.css`, plus individual `./styles/tokens.css` and `./styles/base.css` exports). | Eliminates all `::ng-deep` and `!important` usage while preserving cross-component composition rules cleanly in `base.css`. |
| **10** | **Full Deliverables Scope** | Ship all 25 components, a full 1:1 living-docs playground (`projects/playground/`), unit tests for library and playground, `README.md`, `LICENSE`, `docs/vue-angular-parity.md`, and `.github/workflows/publish.yml`. | Matches the developer experience and release automation of the Vue library from day one. |

---

## 3. Creation & Migration Timeline

### Phase 1 — Workspace, Styles & Core Infrastructure
- Scaffolded the Angular 21 workspace (`angular.json`, `tsconfig.json`, `projects/js-components-angular/`) with build helper scripts:
  - `scripts/build-styles.mjs` — concatenates `tokens.css` + `base.css` into a single import-free `style.css`.
  - `scripts/copy-package-files.mjs` — copies `README.md`, `LICENSE`, and style assets into `dist/js-components-angular/`.
- Ported `--js-*` design tokens (`src/styles/tokens.css`) and shared utility/composition rules (`src/styles/base.css`).
- Ported TypeScript types (`src/lib/types.ts`) and utilities (`uid.ts`, `sanitize.ts`, `search.ts`, `icons.ts`, `position.ts`, `router.ts`, `panel-scroll.token.ts`).
- Built `JsSlotDirective`, `JsPortalDirective`, and `JsToastService`.

### Phases 2A–2D & 3 — All 25 Standalone `OnPush` Signal Components
Built in dependency-ordered batches with unit test suites for each batch:
- **Batch 2A (Foundation)**: `JsIcon`, `JsMarkdown`, `JsModal`, `JsTabs`, `JsNavItem`, `JsNavItemActions`, `JsNavItemIcon`, `JsNavItemLabels`, `JsNavItemNotify`, `JsNavItemTags`
- **Batch 2B (Navigation & Menus)**: `JsPanelNavItem`, `JsBtnSplit`, `JsNavList`, `JsDrop`
- **Batch 2C (Layout & Data Display)**: `JsPanel`, `JsAccordion`, `JsPanelNav`, `JsTitleBar`, `JsTable`
- **Batch 2D (Forms & Inputs)**: `JsInput`, `JsInputCheckbox`, `JsInputRadio` (with `ControlValueAccessor`), `JsForm`
- **Batch 3 (Feedback)**: `JsAlert`, `JsToast` (wired to `JsToastService`)
- Wired `src/public-api.ts` with all 25 concise exports, 25 `Component` aliases, `JS_COMPONENTS`, directives, service, token, and types.

### Phase 4 — Interactive Living Documentation & Playground (`projects/playground/`)
- Built the living-docs application with `SiteHeader`, `SiteFooter`, `HomeViewComponent`, `ComponentDocViewComponent`, `ApiReferenceSectionComponent`, `NotFoundViewComponent`, and `ToastConfigService`.
- Created all 25 interactive `DemoJs*` components covering every theme, size, variant, state, slot, and interactive behavior matching the Vue playground 1:1.
- Added automated routing and demo verification in `projects/playground/src/app/playground.spec.ts`.

### Phase 5 — Packaging, Documentation & CI
- Added packaging contract tests (`package.spec.ts`) verifying all 50 component exports (25 primary + 25 aliases), `JS_COMPONENTS` length, absence of any module-level `toast` export, and `package.json` metadata/exports.
- Wrote `README.md`, `LICENSE` (MIT © 2026 Joseph Steel), `docs/vue-angular-parity.md`, and `.github/workflows/publish.yml` (Node 22, `npm ci`, `npm test`, `npm run build`, `npm publish ./dist/js-components-angular --provenance --access public`).

### Post-Build QA & Visual Parity Polish
During live browser review of the playground, two rounds of real-world Angular-specific issues were uncovered, fixed at the root cause, and locked down with regression tests:
1. **Slot projection & demo parity pass**: Fixed missing leading icons and dropdown arrows (`caret-down`, `chevron-right`, `external`, etc.), fixed `JsBtnSplit` grow-mode segment stretching, and expanded all 25 playground demos from minimal stubs to full 1:1 Vue playground parity.
2. **Layout & CSS specificity pass**: Fixed `JsBtnSplit` `[spaced]="true"` spacing in vertical flex stacks, fixed `JsNavItem` thumbnail card full-bleed sizing, and fixed `JsPanel` hero background centered-action overlap with the heading and caption.

---

## 4. Key Vue → Angular Technical Challenges & Solutions

These were the most important framework differences encountered during the port and how each was solved cleanly:

1. **Angular `<ng-content>` Pass-Through Suppresses Child Fallbacks & Duplicate `select` Slots**
   - *Problem*: In Angular, passing `<ng-content select="[js-icon]" />` into a child component (`<js-nav-item-icon>`) causes Angular to treat the `<ng-content>` node itself as projected content, suppressing the child's `<ng-content>` fallback `<js-icon>`. Additionally, having two `<ng-content select="[js-icon]">` tags across `@if`/`@else` branches routes all projected content to the first slot index only, hiding projected SVGs when the first branch is false.
   - *Solution*: Enforced a strict **single `<ng-content>` per selector per component** rule paired with a pure-CSS `.js-slot-projected` / `.js-slot-fallback` pattern in `base.css` (`.js-slot-projected.js-slot-projected:empty { display: none; }` and `.js-slot-projected.js-slot-projected:not(:empty) + .js-slot-fallback { display: none; }`). Works identically for direct projection, wrapper pass-through (`JsPanelNavItem` → `JsNavItem`), and `JsSlotDirective` templates with zero `!important`.

2. **Angular Custom Element `:host` Wrappers vs. Vue Single-Root Elements**
   - *Problem*: In Vue, `<JsNavItem class="js-btn-split__item">` renders a single `<div class="js-nav-item js-btn-split__item">`. In Angular, `<js-nav-item>`, `<js-btn-split>`, and `<js-panel>` render a host element wrapping the inner root element. Without explicit `:host` + inner flex stretching, `JsBtnSplit` grow segments split apart, `JsBtnSplit` `[spaced]="true"` stayed shrink-wrapped inside `.pg-stack`, and `JsPanel` did not stretch to match grid-row height.
   - *Solution*: Set `flex: 1 1 auto; width: 100%;` on `.js-nav-item`, `flex: 1 1 auto;` on `.js-btn-split`, and `:host { display: flex; flex-direction: column; }` + `.js-panel { flex: 1 1 auto; height: 100%; }` on `JsPanel`.

3. **Global `base.css` vs. Emulated Component Style Load Order & Specificity**
   - *Problem*: Angular injects component `<style>` tags in `<head>` after global `styles.css`. A `(0, 2, 0)` rule in `base.css` (`.js-nav-item--thumb .js-nav-item-thumb { width: 100%; }`) lost a specificity tie to `JsNavItemIcon`'s emulated `.js-nav-item-thumb--lg[_ngcontent-xxx]` (`3.5em`), shrinking thumbnail cards to `56px`.
   - *Solution*: Added `.js-nav-item-thumb--full` (`width: 100%; border-radius: 0;`) directly inside `JsNavItemIcon`, raised the `base.css` fallback selector to `(0, 3, 0)` (`.js-nav-item.js-nav-item--thumb .js-nav-item-thumb`), and used `width: 11rem; max-width: 100%;` on `.js-nav-item--thumb .js-nav-item__trigger`.

4. **Hero `JsPanel` Centered Action Overlap**
   - *Problem*: Absolutely centering a `7.5rem` (`120px`) circle button over the entire `.js-panel` caused it to overlap both the panel heading and bottom caption when default content was empty.
   - *Solution*: Moved centered `primaryAction` (`circle`/`pill`) inside `.js-panel__content-wrap` (between the header and caption/footer) and gave `.js-panel--centered-action .js-panel__content-wrap` a `min-height: 9.5rem` so the circle always has clean breathing room on every viewport from 320px up.

5. **Angular Template & Tooling Quirks**
   - `as` is a reserved keyword in Angular templates → `JsPanel` uses `@switch (this.as())`.
   - `vitest@4.1.12` triggered an npm 10.9 arborist crash (`edgesOut`) → pinned `"vitest": "~4.0.8"` (`4.0.18`).
   - Angular `NG8102`/`NG8107` compiler diagnostics → resolved cleanly with explicit `Record<string, TemplateRef<unknown> | undefined>` return types and non-redundant nullish checks.

---

## 5. Workspace Structure & Verification Baseline

```text
js-components-angular/
├── .github/workflows/publish.yml        # Automated npm publish with provenance
├── docs/
│   ├── migration-and-architecture.md    # This document
│   └── vue-angular-parity.md            # Side-by-side Vue ↔ Angular API map
├── scripts/
│   ├── build-styles.mjs                 # Concatenates tokens.css + base.css -> style.css
│   └── copy-package-files.mjs           # Copies README, LICENSE & styles to dist/
├── projects/
│   ├── js-components-angular/           # Publishable APF library (25 components)
│   │   ├── package.json                 # @steelmasterj/js-components-angular
│   │   └── src/
│   │       ├── public-api.ts            # 25 concise + 25 Component aliases + JS_COMPONENTS
│   │       ├── styles/                  # tokens.css, base.css, index.css
│   │       └── lib/
│   │           ├── components/          # All 25 standalone OnPush signal components
│   │           ├── directives/          # JsSlotDirective, JsPortalDirective
│   │           ├── services/            # JsToastService
│   │           ├── utils/               # uid, sanitize, search, icons, position, router
│   │           └── __tests__/           # 8 Vitest spec files (59 tests)
│   └── playground/                      # Interactive living docs & 25 component demos
│       └── src/app/
│           ├── components/demos/        # All 25 DemoJs* components
│           ├── data/                    # Component registry & API metadata
│           ├── views/                   # Home, ComponentDoc, NotFound
│           └── playground.spec.ts       # 6 Vitest tests (landmarks, all 25 routes, interactive checks)
├── LICENSE                              # MIT © 2026 Joseph Steel
└── README.md                            # Installation, theming, CVA, toast, full 25-component API table
```

### Verified Quality Gates
- **Unit Tests (`npm test`)**: 59/59 library tests (8 spec files) + 6/6 playground tests (including rendering all 25 component pages with zero console errors).
- **APF Library Build (`npm run build`)**: Clean FESM2022 + `.d.ts` output in `dist/js-components-angular/` with self-contained `style.css` (0 `@import` statements).
- **Playground Production Build (`npm run build:playground`)**: Clean production bundle in `dist/playground/`.
- **Package Tarball (`npm run pack:check`)**: Verified clean 9-file npm tarball (`LICENSE`, `README.md`, `package.json`, `fesm2022/*.mjs`, `*.mjs.map`, `types/*.d.ts`, `style.css`, `styles/tokens.css`, `styles/base.css`).
- **Clean-Code Hygiene**: 0 occurrences of `::ng-deep`, `!important`, `@angular/cdk`, `lang="scss"`, `\bfa-`, `bootstrap`, or `tailwind` in `projects/js-components-angular/src/`.
