# Vue (`@steelmasterj/js-components`) Parity Audit Handoff

This handoff checklist captures every framework-agnostic issue uncovered and fixed during the initial code review of `@steelmasterj/js-components-angular` (v0.1.1). Because the Angular library is a 1:1 port of `@steelmasterj/js-components`, many of these accessibility, responsiveness, security, and state-handling edge cases may also exist in the Vue 3 codebase.

> **Usage:** Open the `js-components` (Vue 3) repository and audit each item below against the corresponding Vue SFC/utility. Skip Angular-only items (such as `ControlValueAccessor`, `JsPortalDirective`, `peerDependenciesMeta`, and `package.spec.ts` version pinning), which have already been excluded from this list.

---

## 1. Security & URL Validation (`src/utils/sanitize.js` & Media/Link Components)

- [ ] **`isSafeUrl()` protocol-relative bypass**: Verify `isSafeUrl()` rejects `//evil.example` (`trimmed.startsWith("/") && !trimmed.startsWith("//")`).
- [ ] **Image URL validation (`JsNavItemIcon`, `JsPanel`)**:
  - Verify `JsNavItemIcon` validates `item.img` against unsafe URL schemes (`javascript:`, `data:text/html`) while allowing safe `http:`/`https:`/relative URLs and `data:image/*`.
  - Verify `JsPanel` `backgroundImage` validates the URL AND escapes `\` before `"` and strips `\r\n` before wrapping in `url("...")` so `\"` cannot break out of CSS `url()`.
- [ ] **Link URL validation (`JsNavItem`, `JsTitleBar`, `JsPanel` caption)**:
  - Verify `item.linkExt` and string `item.link`/`route` in `JsNavItem`, breadcrumb `crumb.linkExt` in `JsTitleBar`, and `caption.link`/`caption.linkExt` in `JsPanel` are checked with `isSafeUrl()`.

---

## 2. Accessibility (WCAG 2.1 AA)

### `JsModal`
- [ ] **Titleless accessible name**: If `hideClose` is `false` and neither `title` nor `#header` slot is provided, ensure `aria-labelledby` is NOT set to a non-existent title ID—fall back to `aria-label`.
- [ ] **Focus trap edge cases**:
  - Filter focusable elements to exclude hidden descendants (`[hidden]`, `display: none`, `visibility: hidden`).
  - Trap `Tab`/`Shift+Tab` even when `document.activeElement` is the dialog `<section tabindex="-1">` itself or outside the dialog (e.g., after clicking the backdrop with `closeOnBackdrop="false"`).
  - Listen for `Escape`/`Tab` on `document` while open (cleaned up on close and `unmounted()`) so `Escape` works even if focus falls onto `document.body`.
- [ ] **Lifecycle**: Restore `previouslyFocused` if the modal unmounts while open; reference-count `document.body.style.overflow = "hidden"` for stacked modals; guard post-open focus microtask with `if (!this.modelValue) return`.

### `JsAlert`
- [ ] **Focus ring contrast on solid & dark variants (WCAG 1.4.11)**: Verify `.js-alert__close:focus-visible` and `.js-alert:focus-visible` do not use `#005fcc` over solid info/danger or dark info backgrounds (use `--js-alert-focus-color: currentColor` on `.js-alert--solid` and `.js-alert--dark`).
- [ ] **Valid heading projection**: Change `<p class="js-alert__title">` to `<div class="js-alert__title">` so slotted headings (`<h3>`) are valid HTML.
- [ ] **Exact `parseMarkdown` section matching**: Avoid substring `.includes(section)` false positives (e.g., `"subtitle"` matching `"title"`).

### `JsNavItem`, `JsNavList`, `JsDrop`
- [ ] **WAI-ARIA menu keyboard navigation**: When `role="menu"` is active, verify `ArrowDown`/`ArrowUp`/`Home`/`End` rove focus across enabled `[role="menuitem"]` descendants, `ArrowDown`/`ArrowUp` on the trigger opens the menu and focuses the first/last item, and selecting an item with the keyboard calls `close({ restoreFocus: true })`.
- [ ] **`aria-required-children` on `role="menu"`**:
  - Section headers inside `<ul role="menu">` need `role="presentation"` on the inner `<span>`/`<div>` (not only on `<li>`).
  - In `JsNavList`, disable `role="menu"` when a custom `#item` scoped slot is provided (in case the slot does not render `role="menuitem"`).
- [ ] **Dangling `aria-controls` & missing accessible names**:
  - Only bind `aria-controls` when the dropdown/panel is actually open in the DOM.
  - Ensure icon-only `JsNavItem` triggers (e.g. `kabob: true` or icon + `tip`) get `aria-label`, and avoid duplicate hover tooltips (`title` + CSS `::after`).
  - Pass `aria-label` to `<JsNavList :menu="true">` inside `JsDrop`, and omit `aria-label` on `JsDrop`'s panel when it has no `role` (`role="generic"`).
- [ ] **Invalid HTML5 nesting in `JsNavItemTags`**: Replace `<ul>`/`<li>` (flow content inside `<button>`/`<a>`) with `<span role="group" aria-label="Tags">` + `<span>`.
- [ ] **`JsNavItemNotify` ARIA 1.2**: Avoid `aria-label` directly on a plain `<span>` (`role="generic"`); use `role="status"` when `live` is true and render the pluralized label in `<span class="js-sr-only">` (with `aria-hidden="true"` on the bare count).

### `JsInput` & `JsForm`
- [ ] **`JsInput` empty autocomplete**: When autocomplete matches 0 items and the listbox is removed from the DOM, ensure `aria-expanded="false"` and `aria-controls` is omitted.
- [ ] **`JsInput` select `aria-required`**: Bind `aria-required="true"` on the custom select `<button role="combobox">` when `required` is true.
- [ ] **`JsForm` error summary & multi-step focus**:
  - Ensure `errorSummaryRef.focus()` runs *after* Vue flushes the DOM update (`$nextTick`) when `errors` transitions from empty to non-empty.
  - Add a visually hidden `<output aria-live="polite">` announcing `"Step X of Y: <label>"` and move focus to the step heading (`tabindex="-1"`) on `next()`/`back()`.
  - Forward `:required="!item.optional"` to `<JsInput>`.
  - Support configurable `headingLevel` on the step title (instead of hardcoded `<h3>`).

### `JsPanel`, `JsAccordion`, `JsPanelNav`, `JsTitleBar`, `JsTable`
- [ ] **Prohibited `aria-label`/`aria-labelledby` on `role="generic"`**:
  - `JsPanel`: Omit `aria-labelledby` when `as="div"`.
  - `JsAccordion`: Add `role="region"` when `ariaLabel` is set on the root `<div>`.
- [ ] **`JsPanel` reduced motion & touch**: Reset `scroll-behavior: auto` under `@media (prefers-reduced-motion: reduce)`; reveal `.js-panel--hover .js-panel__action` under `@media (hover: none)`.
- [ ] **`JsPanelNav` live search & focus**: Keep `<output aria-live="polite" aria-atomic="true">` mounted (visually hidden when empty) with `.js-sr-only` units (`"X items found"`); return focus to `.js-panel-nav__search-trigger` when `clearSearch()` closes the search box.
- [ ] **`JsTitleBar` heading & breadcrumbs**: Avoid nesting `<JsNavItem>` (flow content/dropdown) inside `<h1>`–`<h6>`; add CSS alt text `content: "/" / ""` on breadcrumb separators; render non-linked non-last crumbs as `<span>` instead of `<a href="#">`.
- [ ] **`JsTable` accessible name & scopes**: Bind `aria-label` on `<table>` when `caption` is empty; use `scope="colgroup"` when `colspan > 1` and `scope="rowgroup"` when `rowspan > 1`.

---

## 3. Responsiveness (320px+ & Touch Targets)

- [ ] **Inline `grid-column` overriding mobile media queries (`JsForm`, `JsPanel`)**: Replace inline `style="grid-column: ..."` with a CSS custom property (`--js-panel-span` / `--js-form-span`) so `@media (max-width: 640px) { grid-column: 1 / -1; }` actually takes effect without `!important`.
- [ ] **Viewport horizontal clamping on floating dropdowns (`position.js`, `JsNavItem`, `JsDrop`)**: Return an `offsetX` clamp from `computeDropdownPlacement()` and apply `transform: translateX(var(--js-drop-shift, 0px))` so centered triggers do not clip off-screen at 320px.
- [ ] **Coarse-pointer touch targets (`--js-touch-min` / 44px)**: Check `.js-input__option`, `.js-input-checkbox__option`, `.js-input-radio__option`, `.js-input-radio__native--dot`, `.js-nav-item--xs`/`.js-nav-item--sm` (under `@media (pointer: coarse)`), `.js-panel__scroll-btn`, `.js-panel-nav__search-clear`, and `.js-table__cell--interactive`.
- [ ] **Centered `JsTabs` overflow**: Use `justify-content: safe center;` (with `flex-start` fallback at `<= 480px`) so overflowing centered tabs don't clip off the left scroll edge.
- [ ] **Sticky `JsTable` columns on narrow viewports**: Unstick `.js-table__sticky-left` / `.js-table__sticky-right` (`position: static; box-shadow: none;`) at `@media (max-width: 480px)`.
- [ ] **`JsTitleBar` long unbroken text**: Add `min-width: 0` on flex text wrappers and `overflow-wrap: anywhere` on title, subtitle, banner label, and description.
- [ ] **Wrapped `JsBtnSplit` radii**: Restore `border-radius: var(--js-radius-pill)` on wrapped split-button segments at `@media (max-width: 480px)`.

---

## 4. State, Correctness & Token Hygiene

- [ ] **`JsInputCheckbox` default checked bug**: If `modelValue` defaults to `[]` and single-checkbox mode checks `Boolean(modelValue)`, an unbound single checkbox renders checked (`Boolean([]) === true`). Check `modelValue === true`. Also apply disabled styling to single-checkbox `<label>`.
- [ ] **`JsAccordion` numeric ID resolution**: In `resolveItemIndex()`, match `item.id === entry` *before* treating numeric `entry` as an array index. Also verify `[multiple]="true" [collapsible]="false"` opens the first enabled item initially.
- [ ] **`JsToast` timer & Escape edge cases**:
  - Track `hovered` and `focused` separately so mouse-leave does not unpause a keyboard-focused toast.
  - Guard `Escape` dismissal with `resolveDismissible(item)`.
  - Update existing timer entries when `duration` or item data changes (instead of skipping active IDs).
  - Deduplicate custom `id` in the programmatic toast store so duplicate IDs replace in place rather than colliding.
- [ ] **`JsForm` validation & reset**:
  - Support `typeof val === "number"` in `rule.min` / `rule.max` validation (not only string length).
  - Wrap `new RegExp(pat)` in `try/catch`.
  - Re-run conditional field `actions` in `reset()`.
- [ ] **`JsInput` option mouse selection**: Keep `mousedown` strictly `event.preventDefault()` (to avoid blur) and select on `click` so users can drag off to cancel and events don't double-fire.
- [ ] **`JsPanelNav` "Load All" visibility**: Compare the *filtered* item count (`filteredItems.length > itemsLimit`) rather than `total > itemsLimit`.
- [ ] **`JsMarkdown` edge cases**:
  - Render `title` attribute when `showTitle` is true even if `parse` is falsy.
  - Protect generated `<a>` HTML with placeholders before running bold/italic regexes so `*...*` in URLs doesn't corrupt `href`.
  - Only add `target="_blank" rel="noopener noreferrer"` for `http:`/`https:` URLs (not relative/hash/`mailto:` links).
- [ ] **`JsNavItem` document click listener & `JsPanelNavItem` `dropPos`**:
  - Attach `document` click listener only while a dropdown is open (avoid O(N) global listeners).
  - Check whether `JsPanelNavItem` forwards `"tl"`/`"tr"` top placement to `JsNavItem`.
- [ ] **Hardcoded colors**: Audit `JsNavItem`, `JsPanelNav` (`#fde8e8`), `JsTable` (`#1c1f23`), `JsInput`, `JsInputCheckbox`, `JsForm`, `JsPanel`, `JsModal`, and `JsAlert` for hardcoded hex/`rgba()` values that bypass `--js-*` tokens.
- [ ] **Playground initial-load focus**: If the Vue playground router `afterEach` focuses `#main-content` on initial page load, gate it to client-side route transitions so the `.skip-link` remains the first `Tab` stop on initial load.
