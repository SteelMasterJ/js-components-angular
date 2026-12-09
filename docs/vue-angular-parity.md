# Vue (`@steelmasterj/js-components`) ↔ Angular (`@steelmasterj/js-components-angular`) Parity Guide

This guide documents the exact 1:1 mapping between [`@steelmasterj/js-components`](https://github.com/SteelMasterJ/js-components) (Vue 3) and `@steelmasterj/js-components-angular` (Angular 21+).

## 1. Architecture & Registration Parity

| Concept | Vue (`@steelmasterj/js-components`) | Angular (`@steelmasterj/js-components-angular`) |
| :--- | :--- | :--- |
| **Component Architecture** | Vue 3 Options API SFCs | Standalone `OnPush` Signal components |
| **Styling & Tokens** | `@steelmasterj/js-components/style.css` (`--js-*`, `.js-*`) | `@steelmasterj/js-components-angular/style.css` (`--js-*`, `.js-*`) |
| **Component Names** | `JsPanel`, `JsNavItem`, … (25 components) | `JsPanel` / `JsPanelComponent`, `JsNavItem` / `JsNavItemComponent`, … (25 components) |
| **Full Library Registration** | `app.use(JsComponents)` | `imports: [...JS_COMPONENTS]` |
| **Element Selectors** | `<JsPanel>` or `<js-panel>` | `<js-panel>` (kebab-case for all 25 components) |
| **Router Integration** | Optional `vue-router` (`<router-link>` fallback to `<a>`) | Optional `@angular/router` (`inject(Router, { optional: true })`, fallback to `<a>`) |
| **Overlay Teleport** | Vue `<Teleport :to="teleportTo">` | Zero-dependency SSR-safe internal `JsPortalDirective` (no `@angular/cdk`) |
| **Programmatic Toasts** | Module-level `toast.success(...)` helper | Injectable `JsToastService` (`providedIn: 'root'`, signal-backed) |
| **Form Controls** | `v-model` + `$attrs` forwarding | Signal `[(value)]` **AND** Angular `ControlValueAccessor` (Reactive Forms + `[(ngModel)]`) |
| **Panel Scroll Refresh** | `provide/inject` `jsPanelRefreshScroll` | `InjectionToken` `JS_PANEL_REFRESH_SCROLL` |

---

## 2. Two-Way Binding (`v-model`) Mapping

In Vue, components use `v-model` (`modelValue` + `update:modelValue`) and `v-model:items`. In Angular, each component uses a descriptive signal `model()` input/output pair:

| Component | Vue `v-model` | Angular Signal `model()` |
| :--- | :--- | :--- |
| `JsAlert` | `v-model` (`boolean`) | `[(open)]` |
| `JsModal` | `v-model` (`boolean`) | `[(open)]` |
| `JsDrop` | `v-model` (`boolean`) | `[(open)]` |
| `JsToast` | `v-model` (`boolean`), `v-model:items` | `[(open)]`, `[(items)]` |
| `JsTabs` | `v-model` (`string \| number`) | `[(value)]` |
| `JsAccordion` | `v-model` (`string \| number \| Array \| null`) | `[(value)]` |
| `JsInput` | `v-model` | `[(value)]` or `formControl` / `formControlName` / `[(ngModel)]` |
| `JsInputCheckbox` | `v-model` (`boolean \| Array`) | `[(value)]` or `formControl` / `formControlName` / `[(ngModel)]` |
| `JsInputRadio` | `v-model` | `[(value)]` or `formControl` / `formControlName` / `[(ngModel)]` |
| `JsForm` | `v-model` (`{ steps, items, buttons }`) | `[(schema)]` |

---

## 3. Collision-Free Output Naming

Angular templates bind native DOM events (`(click)`, `(change)`, `(focus)`, `(blur)`, `(submit)`, `(reset)`, `(select)`, `(toggle)`) directly alongside component outputs. To prevent accidental double-firing or DOM event collisions, `@steelmasterj/js-components-angular` uses descriptive, collision-free output names with typed event payloads:

| Component(s) | Vue Event (`@event`) | Angular Output (`(output)`) |
| :--- | :--- | :--- |
| `JsNavItem`, `JsPanelNavItem`, `JsBtnSplit`, `JsNavList`, `JsPanelNav` | `@click` | `(itemClick)` |
| `JsNavItem`, `JsPanelNavItem`, `JsBtnSplit` | `@toggle` | `(dropdownToggle)` |
| `JsNavList`, `JsDrop`, `JsPanelNav` | `@select` | `(itemSelect)` |
| `JsModal`, `JsDrop` | `@open`, `@close` | `(opened)`, `(closed)` |
| `JsTabs`, `JsDrop` | `@change`, `@tab-change` | `(tabChange)` |
| `JsAccordion` | `@change`, `@toggle`, `@open`, `@close` | `(accordionChange)`, `(itemToggle)`, `(itemOpen)`, `(itemClose)` |
| `JsPanel` | `@action-click` | `(actionClick)` |
| `JsPanelNav` | `@search`, `@config-change` | `(searchChange)`, `(configChange)` |
| `JsTable` | `@cell-click` | `(cellClick)` |
| `JsInput` | `@change`, `@select`, `@focus`, `@blur` | `(inputChange)`, `(optionSelect)`, `(inputFocus)`, `(inputBlur)` |
| `JsInputCheckbox` | `@change` | `(checkboxChange)` |
| `JsInputRadio` | `@change` | `(radioChange)` |
| `JsForm` | `@submit`, `@reset`, `@step-change`, `@change`, `@dismiss-status` | `(formSubmit)`, `(formReset)`, `(stepChange)`, `(fieldChange)`, `(dismissStatus)` |
| `JsAlert`, `JsToast` | `@dismiss` | `(dismiss)` |
| `JsToast` | `@action` | `(toastAction)` |

---

## 4. Dynamic Component Inputs

| Component | Vue Props | Angular Inputs |
| :--- | :--- | :--- |
| `JsModal` | `:component="Comp" :component-props="{ ... }"` | `[component]="Comp" [componentProps]="{ ... }"` |
| `JsDrop` | `:component="Comp" :component-props="{ ... }"` | `[component]="Comp" [componentProps]="{ ... }"` |
| `JsNavList` (`item`) | `{ component: Comp, props: { ... } }` | `{ component: Comp, props: { ... } }` |

---

## 5. Slot Projection Mapping

### Simple Static Slots (`<ng-content>`)

| Vue Named Slot | Angular Projected Element Attribute |
| :--- | :--- |
| `#default` | Default child content |
| `#icon` | `[js-icon]` |
| `#title` | `[js-title]` |
| `#header` | `[js-header]` |
| `#headerLeft` | `[js-header-left]` |
| `#headerRight` | `[js-header-right]` |
| `#above` | `[js-above]` |
| `#subActions` | `[js-sub-actions]` |
| `#footer` | `[js-footer]` |
| `#actions` | `[js-actions]` |
| `#action` | `[js-action]` |
| `#close-icon` | `[js-close-icon]` |
| `#banner-icon` | `[js-banner-icon]` |
| `#notify-icon` | `[js-notify-icon]` |
| `#tags` | `[js-tags]` |
| `#prefix` / `#suffix` | `[js-prefix]` / `[js-suffix]` |
| `#empty` | `[js-empty]` (or `ng-template[jsSlot="empty"]`) |

### Scoped, Repeated, and Dynamic Slots (`ng-template[jsSlot="..."]`)

Import `JsSlotDirective` and declare templates with `jsSlot="..."`:

| Component | Vue Scoped / Dynamic Slot | Angular `JsSlotDirective` |
| :--- | :--- | :--- |
| `JsTabs` | `#tab-icon`, `#tab-label`, `#tab-<id>`, `#tab<index>`, `#panel` | `jsSlot="tab-icon"`, `jsSlot="tab-label"`, `jsSlot="tab-<id>"`, `jsSlot="tab<index>"`, `jsSlot="panel"` |
| `JsAccordion` | `#item-icon`, `#item-label`, `#chevron`, `#item-<id>`, `#item<index>`, `#panel` | `jsSlot="item-icon"`, `jsSlot="item-label"`, `jsSlot="chevron"`, `jsSlot="item-<id>"`, `jsSlot="item<index>"`, `jsSlot="panel"` |
| `JsNavList` | `#item="{ item, index }"` | `<ng-template jsSlot="item" let-item let-index="index">` |
| `JsTable` | `#header-cell`, `#cell` | `<ng-template jsSlot="header-cell" let-cell ...>`, `<ng-template jsSlot="cell" let-cell ...>` |
| `JsDrop` | `#trigger="{ open, toggle, panelId }"` | `<ng-template jsSlot="trigger" let-open="open" let-toggle="toggle" let-panelId="panelId">` |
| `JsNavItem` / `JsPanelNavItem` | `#dropdown="{ close }"` | `<ng-template jsSlot="dropdown" let-close="close">` |
| `JsModal` | `#header`, `#footer` | `[js-header]` / `[js-footer]` or `jsSlot="header"` / `jsSlot="footer"` |
| `JsToast` | `#actions="{ item, dismiss }"` | `[js-actions]` or `<ng-template jsSlot="actions" let-item let-dismiss="dismiss">` |

---

## 6. Complete 25-Component Inventory

1. `JsIcon` (`js-icon`)
2. `JsMarkdown` (`js-markdown`)
3. `JsModal` (`js-modal`)
4. `JsTabs` (`js-tabs`)
5. `JsAlert` (`js-alert`)
6. `JsToast` (`js-toast`) + `JsToastService`
7. `JsNavItem` (`js-nav-item`)
8. `JsNavItemActions` (`js-nav-item-actions`)
9. `JsNavItemIcon` (`js-nav-item-icon`)
10. `JsNavItemLabels` (`js-nav-item-labels`)
11. `JsNavItemNotify` (`js-nav-item-notify`)
12. `JsNavItemTags` (`js-nav-item-tags`)
13. `JsPanelNavItem` (`js-panel-nav-item`)
14. `JsBtnSplit` (`js-btn-split`)
15. `JsNavList` (`js-nav-list`)
16. `JsDrop` (`js-drop`)
17. `JsPanel` (`js-panel`)
18. `JsAccordion` (`js-accordion`)
19. `JsPanelNav` (`js-panel-nav`)
20. `JsTitleBar` (`js-title-bar`)
21. `JsTable` (`js-table`)
22. `JsInput` (`js-input`)
23. `JsInputCheckbox` (`js-input-checkbox`)
24. `JsInputRadio` (`js-input-radio`)
25. `JsForm` (`js-form`)
