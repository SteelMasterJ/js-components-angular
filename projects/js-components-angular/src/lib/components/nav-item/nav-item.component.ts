import { DOCUMENT, NgTemplateOutlet, isPlatformBrowser } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  TemplateRef,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { Router } from "@angular/router";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type {
  JsDropSize,
  JsNavItemClickEvent,
  JsNavItemData,
  JsNavItemTheme,
  JsNotifyColor,
  JsParseMarkdown,
  JsSize,
  JsTabItem,
  JsTheme,
} from "../../types";
import { computeDropdownPlacement } from "../../utils/position";
import {
  navigateWithRouter,
  resolveLinkTag,
  resolveRouterHref,
} from "../../utils/router";
import { isSafeUrl } from "../../utils/sanitize";
import { createUid } from "../../utils/uid";
import { JsMarkdown } from "../markdown/markdown.component";
import { JsTabs } from "../tabs/tabs.component";
import { JsNavItemActions } from "./nav-item-actions.component";
import { JsNavItemIcon } from "./nav-item-icon.component";
import { JsNavItemLabels } from "./nav-item-labels.component";
import { JsNavItemNotify } from "./nav-item-notify.component";
import { JsNavItemTags } from "./nav-item-tags.component";

const VALID_BUTTON_TYPES = new Set(["button", "submit", "reset"]);

@Component({
  selector: "js-nav-item",
  standalone: true,
  imports: [
    JsMarkdown,
    JsTabs,
    JsSlotDirective,
    JsNavItemTags,
    JsNavItemIcon,
    JsNavItemLabels,
    JsNavItemNotify,
    JsNavItemActions,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    "[class.js-host-block]": "isBlock()",
  },
  template: `
    <div
      #rootRef
      [class]="rootClasses()"
      (keydown)="onRootKeydown($event)"
    >
      <ng-template #triggerContent>
        <span class="js-nav-item__tags js-slot-projected"><ng-content select="[js-tags]" /></span>
        @if (slotMap()['tags']; as tagsTpl) {
          <span class="js-nav-item__tags js-slot-fallback">
            <ng-container
              [ngTemplateOutlet]="tagsTpl"
              [ngTemplateOutletContext]="{ $implicit: item(), item: item() }"
            />
          </span>
        } @else if (hasDataTags()) {
          <span class="js-nav-item__tags js-slot-fallback">
            <js-nav-item-tags [item]="item()" />
          </span>
        }

        <span
          class="js-nav-item__media js-slot-projected"
          [style.color]="item().iconColor || null"
        ><ng-content select="[js-icon]" /></span>
        @if (slotMap()['icon']; as iconTpl) {
          <js-nav-item-icon
            [item]="item()"
            [circle]="isCircle()"
            [thumb]="isThumb()"
            [customTemplate]="iconTpl"
            class="js-nav-item__media js-slot-fallback"
          />
        } @else if (hasDataIconOrMedia()) {
          <js-nav-item-icon
            [item]="item()"
            [circle]="isCircle()"
            [thumb]="isThumb()"
            class="js-nav-item__media js-slot-fallback"
          />
        }

        @if (slotMap()['default']; as defaultTpl) {
          <ng-container
            [ngTemplateOutlet]="defaultTpl"
            [ngTemplateOutletContext]="{ $implicit: item(), item: item() }"
          />
        } @else {
          <ng-content />
        }

        @if (item().label || item().subLabel) {
          <js-nav-item-labels
            [item]="item()"
            [parseMarkdown]="parseMarkdown()"
            [wrap]="wrap()"
            [wrapLabel]="wrapLabel()"
            [wrapSubLabel]="wrapSubLabel()"
            class="js-nav-item__labels"
          />
        }

        @if (hasNotify()) {
          <js-nav-item-notify
            [item]="item()"
            [notifyColor]="item().notifyColor || notifyColor()"
            [iconTemplate]="slotMap()['notify-icon'] ?? null"
            class="js-nav-item__notify"
          >
            <ng-content select="[js-notify-icon]" ngProjectAs="[js-icon]" />
          </js-nav-item-notify>
        }

        <span class="js-nav-item__action js-slot-projected"><ng-content select="[js-action]" /></span>
        @if (slotMap()['action']; as actionTpl) {
          <js-nav-item-actions
            [item]="item()"
            [customTemplate]="actionTpl"
            class="js-nav-item__action js-slot-fallback"
          />
        } @else if (hasDataAction()) {
          <js-nav-item-actions
            [item]="item()"
            class="js-nav-item__action js-slot-fallback"
          />
        }
      </ng-template>

      @if (resolvedTag() === 'a') {
        <a
          #triggerRef
          [attr.id]="item().id || null"
          [class]="triggerClasses()"
          [attr.data-test-id]="item().dataTestId || null"
          [attr.data-tip]="item().tip || null"
          [attr.aria-label]="resolvedAriaLabel()"
          [attr.aria-disabled]="isDisabled() ? 'true' : null"
          [attr.tabindex]="isDisabled() ? -1 : null"
          [attr.href]="resolvedHref() ?? null"
          [attr.target]="isExternal() ? '_blank' : null"
          [attr.rel]="isExternal() ? 'noopener noreferrer' : null"
          [attr.aria-current]="isActive() ? 'page' : null"
          [attr.role]="itemRole() || null"
          (click)="onTriggerClick($event)"
        >
          <ng-container [ngTemplateOutlet]="triggerContent" />
        </a>
      } @else {
        <button
          #triggerRef
          [attr.id]="item().id || null"
          [class]="triggerClasses()"
          [attr.data-test-id]="item().dataTestId || null"
          [attr.data-tip]="item().tip || null"
          [attr.aria-label]="resolvedAriaLabel()"
          [attr.type]="resolvedButtonType()"
          [disabled]="isDisabled()"
          [attr.role]="itemRole() || null"
          [attr.aria-haspopup]="hasDropdown() ? (isDropTabs() ? 'true' : 'menu') : null"
          [attr.aria-expanded]="
            hasDropdown()
              ? dropdownOpen()
                ? 'true'
                : 'false'
              : item().ariaExpanded !== undefined
                ? item().ariaExpanded
                  ? 'true'
                  : 'false'
                : null
          "
          [attr.aria-controls]="hasDropdown() && dropdownOpen() ? dropdownId : (item().ariaControls || null)"
          (click)="onTriggerClick($event)"
        >
          <ng-container [ngTemplateOutlet]="triggerContent" />
        </button>
      }

      @if (hasDropdown() && dropdownOpen()) {
        <div
          [id]="dropdownId"
          #dropRef
          [class]="dropClasses()"
          [style.--js-drop-shift]="dropOffsetX() ? dropOffsetX() + 'px' : null"
          [attr.role]="isDropTabs() ? 'region' : null"
          [attr.aria-label]="isDropTabs() ? (item().label ? item().label + ' menu' : 'Submenu') : null"
        >
          <div class="js-slot-projected js-slot-projected--block"><ng-content select="[js-dropdown]" /></div>
          @if (slotMap()['dropdown']; as dropTpl) {
            <div class="js-slot-fallback">
              <ng-container
                [ngTemplateOutlet]="dropTpl"
                [ngTemplateOutletContext]="{ items: item().items, close: boundClose }"
              />
            </div>
          } @else {
            <div class="js-slot-fallback">
              @if (isDropTabs()) {
                <js-tabs
                  [(value)]="activeDropTab"
                  [items]="dropTabItems()"
                  [theme]="resolvedDropTheme()"
                  size="sm"
                  [parseMarkdown]="!!(item().parseMarkdown || parseMarkdown())"
                  [ariaLabel]="item().label ? item().label + ' tabs' : 'Menu tabs'"
                >
                  <ng-template jsSlot="panel" let-tab>
                    <ul
                      class="js-nav-item__menu-list"
                      role="menu"
                      [attr.aria-label]="tab.label ? tab.label + ' menu' : 'Submenu'"
                    >
                      @for (sub of tab.items || []; track sub.id != null ? sub.id : $index) {
                        <li
                          [attr.role]="sub.header ? 'presentation' : 'none'"
                          class="js-nav-item__menu-entry"
                        >
                          @if (sub.header) {
                            <span class="js-nav-item__menu-header" role="presentation">
                              <js-markdown
                                [parse]="!!(item().parseMarkdown || parseMarkdown())"
                                [val]="sub.label || ''"
                              />
                            </span>
                          } @else if (sub.divider) {
                            <hr class="js-nav-item__menu-divider" />
                          } @else {
                            <js-nav-item
                              [item]="sub"
                              itemRole="menuitem"
                              [child]="true"
                              [block]="true"
                              [size]="sub.size || 'sm'"
                              [theme]="resolvedDropTheme() === 'dark' ? 'light-text' : 'dark-text'"
                              [dropTheme]="resolvedDropTheme()"
                              [dropSize]="resolvedDropSize()"
                              [parseMarkdown]="sub.parseMarkdown || item().parseMarkdown || parseMarkdown()"
                              (itemClick)="onChildClick($event)"
                            />
                          }
                        </li>
                      }
                    </ul>
                  </ng-template>
                </js-tabs>
              } @else {
                <ul
                  class="js-nav-item__menu-list"
                  role="menu"
                  [attr.aria-label]="item().label ? item().label + ' menu' : 'Submenu'"
                >
                  @for (sub of normalizedChildItems(); track sub.id != null ? sub.id : $index) {
                    <li
                      [attr.role]="sub.header ? 'presentation' : 'none'"
                      class="js-nav-item__menu-entry"
                    >
                      @if (sub.header) {
                        <span class="js-nav-item__menu-header" role="presentation">
                          <js-markdown
                            [parse]="!!(item().parseMarkdown || parseMarkdown())"
                            [val]="sub.label || ''"
                          />
                        </span>
                      } @else if (sub.divider) {
                        <hr class="js-nav-item__menu-divider" />
                      } @else {
                        <js-nav-item
                          [item]="sub"
                          itemRole="menuitem"
                          [child]="true"
                          [block]="true"
                          [size]="sub.size || 'sm'"
                          [theme]="resolvedDropTheme() === 'dark' ? 'light-text' : 'dark-text'"
                          [dropTheme]="resolvedDropTheme()"
                          [dropSize]="resolvedDropSize()"
                          [parseMarkdown]="sub.parseMarkdown || item().parseMarkdown || parseMarkdown()"
                          (itemClick)="onChildClick($event)"
                        />
                      }
                    </li>
                  }
                </ul>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: inline-flex;
      min-width: 0;
      max-width: 100%;
    }

    :host(.js-host-block) {
      display: flex;
      width: 100%;
    }

    .js-nav-item {
      position: relative;
      display: inline-flex;
      flex: 1 1 auto;
      width: 100%;
      min-width: 0;
      max-width: 100%;
      font-family: var(--js-font-family);
    }

    .js-nav-item--block {
      display: flex;
      width: 100%;
    }

    .js-nav-item__trigger {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: flex-start;
      gap: 0.55em;
      width: 100%;
      min-width: 0;
      min-height: var(--js-touch-min);
      padding: 0.5em 0.8em;
      border: 1px solid transparent;
      border-radius: var(--js-radius-pill);
      background-color: var(--js-color-surface);
      color: var(--js-color-primary-hover);
      font-family: inherit;
      font-size: var(--js-font-size-md);
      font-weight: 600;
      line-height: 1.3;
      text-align: left;
      text-decoration: none;
      cursor: pointer;
      box-sizing: border-box;
      transition: background-color var(--js-transition-fast),
        color var(--js-transition-fast), border-color var(--js-transition-fast),
        box-shadow var(--js-transition-fast);
    }

    .js-nav-item__trigger:hover,
    .js-nav-item__trigger--active {
      background-color: var(--js-color-primary-soft);
    }

    .js-nav-item__trigger:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: var(--js-focus-offset);
    }

    .js-nav-item__tags {
      position: absolute;
      z-index: 1;
      top: -0.65em;
      inset-inline-start: 0.35em;
      pointer-events: none;
    }

    .js-nav-item__media {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .js-nav-item__action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-inline-start: auto;
    }

    /* Accessible Tooltip on hover AND focus-visible */
    .js-nav-item__trigger--tip::after {
      content: attr(data-tip);
      position: absolute;
      z-index: var(--js-z-tooltip);
      padding: 0.25rem 0.5rem;
      border-radius: var(--js-radius-sm);
      background-color: var(--js-color-surface-dark);
      color: var(--js-color-text-inverse);
      font-size: var(--js-font-size-xs);
      font-weight: 500;
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      visibility: hidden;
      transition: opacity var(--js-transition-fast);
    }

    .js-nav-item__trigger--tip:hover::after,
    .js-nav-item__trigger--tip:focus-visible::after {
      opacity: 1;
      visibility: visible;
    }

    .js-nav-item__trigger--tip-tr::after {
      bottom: calc(100% + 0.35rem);
      right: 0;
    }

    .js-nav-item__trigger--tip-tl::after {
      bottom: calc(100% + 0.35rem);
      left: 0;
    }

    .js-nav-item__trigger--tip-t::after {
      bottom: calc(100% + 0.35rem);
      left: 50%;
      transform: translateX(-50%);
    }

    .js-nav-item__trigger--tip-br::after {
      top: calc(100% + 0.35rem);
      right: 0;
    }

    .js-nav-item__trigger--tip-bl::after {
      top: calc(100% + 0.35rem);
      left: 0;
    }

    .js-nav-item__trigger--tip-b::after {
      top: calc(100% + 0.35rem);
      left: 50%;
      transform: translateX(-50%);
    }

    .js-nav-item__trigger--tip-l::after {
      right: calc(100% + 0.35rem);
      top: 50%;
      transform: translateY(-50%);
    }

    .js-nav-item__trigger--tip-r::after {
      left: calc(100% + 0.35rem);
      top: 50%;
      transform: translateY(-50%);
    }

    /* Sizes */
    .js-nav-item--xs .js-nav-item__trigger {
      font-size: var(--js-font-size-xs);
      min-height: 1.85rem;
      padding: 0.25em 0.55em;
      gap: 0.35em;
    }

    .js-nav-item--sm .js-nav-item__trigger {
      font-size: var(--js-font-size-sm);
      min-height: 2rem;
      padding: 0.35em 0.65em;
      gap: 0.45em;
    }

    @media (pointer: coarse) {
      .js-nav-item--xs .js-nav-item__trigger,
      .js-nav-item--sm .js-nav-item__trigger {
        min-height: var(--js-touch-min);
      }
    }

    .js-nav-item--lg .js-nav-item__trigger {
      font-size: var(--js-font-size-lg);
      padding: 0.6em 1em;
    }

    .js-nav-item--xl .js-nav-item__trigger {
      font-size: var(--js-font-size-xl);
      padding: 0.65em 1.1em;
    }

    .js-nav-item--xxl .js-nav-item__trigger {
      font-size: clamp(1.75rem, 5vw, 3rem);
      border-radius: var(--js-radius-md);
      padding: 0.25em 0.5em;
    }

    /* Shape Variants */
    .js-nav-item--inset .js-nav-item__trigger {
      box-shadow: inset 0 0 0 3px var(--js-color-divider);
    }

    .js-nav-item--circle .js-nav-item__trigger {
      flex-direction: column;
      justify-content: center;
      text-align: center;
      width: 7.5rem;
      height: 7.5rem;
      border-radius: 50%;
      padding: var(--js-space-3);
      gap: var(--js-space-1);
    }

    .js-nav-item--circle .js-nav-item__labels {
      flex: 0 1 auto;
      text-align: center;
      max-width: 100%;
    }

    .js-nav-item--circle .js-nav-item__media {
      font-size: 2rem;
    }

    .js-nav-item--circle .js-nav-item__action {
      margin-inline-start: 0;
    }

    .js-nav-item--thumb .js-nav-item__trigger {
      flex-direction: column;
      justify-content: flex-end;
      padding: 0;
      border-radius: var(--js-radius-md);
      overflow: hidden;
      width: 11rem;
      max-width: 100%;
      gap: 0;
    }

    .js-nav-item--thumb .js-nav-item__media {
      width: 100%;
    }

    .js-nav-item--thumb .js-nav-item__labels {
      width: 100%;
      padding: var(--js-space-2);
      background-color: color-mix(in srgb, var(--js-color-surface) 90%, transparent);
      color: var(--js-color-text);
      box-sizing: border-box;
    }

    .js-nav-item--thumb .js-nav-item__notify {
      position: absolute;
      top: var(--js-space-2);
      right: var(--js-space-2);
    }

    .js-nav-item--thumb .js-nav-item__tags {
      top: var(--js-space-2);
      inset-inline-start: var(--js-space-2);
    }

    /* Disabled */
    .js-nav-item--disabled .js-nav-item__trigger {
      background-color: var(--js-color-disabled-bg);
      color: var(--js-color-disabled-text);
      opacity: 0.72;
      cursor: not-allowed;
    }

    .js-nav-item--disabled .js-nav-item__trigger:hover {
      background-color: var(--js-color-disabled-bg);
    }

    /* Themes (WCAG 2.1 AA contrast compliant) */
    .js-nav-item--light .js-nav-item__trigger {
      background-color: var(--js-color-surface);
      color: var(--js-color-primary-hover);
      border-color: var(--js-color-border);
    }

    .js-nav-item--light .js-nav-item__trigger:hover,
    .js-nav-item--light .js-nav-item__trigger--active {
      background-color: var(--js-color-primary-soft);
    }

    .js-nav-item--light-text .js-nav-item__trigger {
      background-color: transparent;
      color: var(--js-color-text-inverse);
    }

    .js-nav-item--light-text .js-nav-item__trigger:hover,
    .js-nav-item--light-text .js-nav-item__trigger--active {
      background-color: var(--js-color-hover-overlay-inverse);
    }

    .js-nav-item--dark .js-nav-item__trigger {
      background-color: var(--js-color-surface-dark);
      color: var(--js-color-text-inverse);
    }

    .js-nav-item--dark .js-nav-item__trigger:hover,
    .js-nav-item--dark .js-nav-item__trigger--active {
      background-color: var(--js-color-surface-dark-hover);
    }

    .js-nav-item--dark-text .js-nav-item__trigger {
      background-color: transparent;
      color: var(--js-color-text);
    }

    .js-nav-item--dark-text .js-nav-item__trigger:hover,
    .js-nav-item--dark-text .js-nav-item__trigger--active {
      background-color: var(--js-color-surface-hover);
    }

    .js-nav-item--lightblue .js-nav-item__trigger {
      background-color: var(--js-color-primary-soft);
      color: var(--js-color-primary-hover);
    }

    .js-nav-item--lightblue .js-nav-item__trigger:hover,
    .js-nav-item--lightblue .js-nav-item__trigger--active {
      background-color: var(--js-color-primary-soft-hover);
    }

    .js-nav-item--blue .js-nav-item__trigger {
      background-color: var(--js-color-primary);
      color: var(--js-color-primary-text);
    }

    .js-nav-item--blue .js-nav-item__trigger:hover,
    .js-nav-item--blue .js-nav-item__trigger--active {
      background-color: var(--js-color-primary-hover);
    }

    .js-nav-item--blue-text .js-nav-item__trigger {
      background-color: transparent;
      color: var(--js-color-primary);
    }

    .js-nav-item--blue-text .js-nav-item__trigger:hover,
    .js-nav-item--blue-text .js-nav-item__trigger--active {
      background-color: var(--js-color-primary-soft);
    }

    .js-nav-item--darkblue .js-nav-item__trigger {
      background-color: var(--js-color-primary-hover);
      color: var(--js-color-primary-text);
    }

    .js-nav-item--darkblue .js-nav-item__trigger:hover,
    .js-nav-item--darkblue .js-nav-item__trigger--active {
      background-color: var(--js-color-primary-dark);
    }

    .js-nav-item--darkblue-text .js-nav-item__trigger {
      background-color: transparent;
      color: var(--js-color-primary-hover);
    }

    .js-nav-item--darkblue-text .js-nav-item__trigger:hover,
    .js-nav-item--darkblue-text .js-nav-item__trigger--active {
      background-color: var(--js-color-primary-soft);
    }

    .js-nav-item--green .js-nav-item__trigger {
      background-color: var(--js-color-success);
      color: var(--js-color-text-inverse);
    }

    .js-nav-item--green .js-nav-item__trigger:hover,
    .js-nav-item--green .js-nav-item__trigger--active {
      background-color: var(--js-color-success-hover);
    }

    .js-nav-item--green-text .js-nav-item__trigger {
      background-color: transparent;
      color: var(--js-color-success);
    }

    .js-nav-item--green-text .js-nav-item__trigger:hover,
    .js-nav-item--green-text .js-nav-item__trigger--active {
      background-color: color-mix(in srgb, var(--js-color-success) 12%, transparent);
    }

    .js-nav-item--orange .js-nav-item__trigger {
      background-color: var(--js-color-orange);
      color: var(--js-color-text-inverse);
    }

    .js-nav-item--orange .js-nav-item__trigger:hover,
    .js-nav-item--orange .js-nav-item__trigger--active {
      background-color: var(--js-color-orange-hover);
    }

    .js-nav-item--orange-text .js-nav-item__trigger {
      background-color: transparent;
      color: var(--js-color-orange);
    }

    .js-nav-item--orange-text .js-nav-item__trigger:hover,
    .js-nav-item--orange-text .js-nav-item__trigger--active {
      background-color: color-mix(in srgb, var(--js-color-orange) 12%, transparent);
    }

    .js-nav-item--lightorange .js-nav-item__trigger {
      background-color: var(--js-color-orange-soft);
      color: var(--js-color-orange-hover);
    }

    .js-nav-item--lightorange .js-nav-item__trigger:hover,
    .js-nav-item--lightorange .js-nav-item__trigger--active {
      background-color: var(--js-color-orange-soft-hover);
    }

    .js-nav-item--purple .js-nav-item__trigger {
      background-color: var(--js-color-purple);
      color: var(--js-color-text-inverse);
    }

    .js-nav-item--purple .js-nav-item__trigger:hover,
    .js-nav-item--purple .js-nav-item__trigger--active {
      background-color: var(--js-color-purple-hover);
    }

    .js-nav-item--purple-text .js-nav-item__trigger {
      background-color: transparent;
      color: var(--js-color-purple);
    }

    .js-nav-item--purple-text .js-nav-item__trigger:hover,
    .js-nav-item--purple-text .js-nav-item__trigger--active {
      background-color: color-mix(in srgb, var(--js-color-purple) 12%, transparent);
    }

    .js-nav-item--heading .js-nav-item__trigger,
    .js-nav-item--headingdark .js-nav-item__trigger {
      background-color: transparent;
      border-radius: var(--js-radius-md);
      padding: 0.25em 0.5em;
      font-size: 1.5rem;
    }

    .js-nav-item--heading .js-nav-item__trigger {
      color: var(--js-color-text);
    }

    .js-nav-item--heading .js-nav-item__trigger:hover {
      background-color: var(--js-color-surface-hover);
    }

    .js-nav-item--headingdark .js-nav-item__trigger {
      color: var(--js-color-text-inverse);
    }

    .js-nav-item--headingdark .js-nav-item__trigger:hover {
      background-color: var(--js-color-hover-overlay-inverse);
    }

    .js-nav-item--light-xray .js-nav-item__trigger {
      background-color: color-mix(in srgb, var(--js-color-surface) 85%, transparent);
      color: var(--js-color-text);
      backdrop-filter: blur(4px);
    }

    .js-nav-item--light-xray .js-nav-item__trigger:hover,
    .js-nav-item--light-xray .js-nav-item__trigger--active {
      background-color: var(--js-color-surface);
    }

    .js-nav-item--dark-xray .js-nav-item__trigger {
      background-color: var(--js-color-backdrop);
      color: var(--js-color-text-inverse);
      backdrop-filter: blur(4px);
    }

    .js-nav-item--dark-xray .js-nav-item__trigger:hover,
    .js-nav-item--dark-xray .js-nav-item__trigger--active {
      background-color: color-mix(in srgb, var(--js-color-surface-dark) 88%, transparent);
    }

    /* Dropdown menu */
    .js-nav-item__drop {
      position: absolute;
      top: calc(100% + 0.35rem);
      left: 0;
      z-index: var(--js-z-dropdown);
      min-width: 12rem;
      max-width: calc(100vw - 1.5rem);
      padding: var(--js-space-2);
      border-radius: var(--js-radius-md);
      box-shadow: var(--js-shadow-md);
      text-align: left;
      transform: translateX(var(--js-drop-shift, 0px));
    }

    .js-nav-item__drop--scrollable {
      max-height: calc(100vh - 1.5rem);
      max-height: calc(100dvh - 1.5rem);
      overflow-y: auto;
    }

    .js-nav-item__drop--above {
      top: auto;
      bottom: calc(100% + 0.35rem);
    }

    .js-nav-item__drop--right {
      left: auto;
      right: 0;
    }

    .js-nav-item__drop--child {
      top: 0;
      left: calc(100% + 0.25rem);
    }

    .js-nav-item__drop--child.js-nav-item__drop--above {
      top: auto;
      bottom: 0;
    }

    .js-nav-item__drop--child.js-nav-item__drop--right {
      left: auto;
      right: calc(100% + 0.25rem);
    }

    .js-nav-item__drop--sm {
      width: min(13rem, calc(100vw - 1.5rem));
    }

    .js-nav-item__drop--md {
      width: min(18rem, calc(100vw - 1.5rem));
    }

    .js-nav-item__drop--lg {
      width: min(23rem, calc(100vw - 1.5rem));
    }

    .js-nav-item__drop--min {
      min-width: unset;
    }

    .js-nav-item__drop--dark {
      background-color: var(--js-color-surface-dark);
      color: var(--js-color-text-inverse);
      border: 1px solid var(--js-color-divider-dark);
    }

    .js-nav-item__drop--light {
      background-color: var(--js-color-surface);
      color: var(--js-color-text);
      border: 1px solid var(--js-color-border);
    }

    .js-nav-item__menu-list {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .js-nav-item__menu-entry {
      display: block;
    }

    .js-nav-item__menu-header {
      display: block;
      padding: 0.35rem 0.65rem 0.2rem;
      font-size: var(--js-font-size-xs);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      opacity: 0.78;
    }

    .js-nav-item__menu-divider {
      border: 0;
      border-top: 1px solid currentColor;
      opacity: 0.18;
      margin: 0.35rem 0;
    }

    @media (max-width: 640px) {
      .js-nav-item__drop--child,
      .js-nav-item__drop--child.js-nav-item__drop--right {
        position: static;
        width: 100%;
        margin-top: var(--js-space-1);
        box-shadow: none;
      }
    }
  `,
})
export class JsNavItem {
  readonly item = input.required<JsNavItemData>();
  readonly size = input<JsSize>("md");
  readonly active = input<boolean>(false);
  readonly child = input<boolean>(false);
  readonly itemRole = input<string>("");
  readonly disabled = input<boolean>(false);
  readonly block = input<boolean>(false);
  readonly wrap = input<boolean>(false);
  readonly wrapLabel = input<boolean>(false);
  readonly wrapSubLabel = input<boolean>(false);
  readonly inset = input<boolean>(false);
  readonly circle = input<boolean>(false);
  readonly thumb = input<boolean>(false);
  readonly theme = input<JsNavItemTheme>("light");
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly dropRight = input<boolean>(false);
  readonly dropAbove = input<boolean>(false);
  readonly dropTabs = input<boolean>(false);
  readonly dropTabSelected = input<number>(0);
  readonly dropSize = input<JsDropSize>("auto");
  readonly dropTheme = input<JsTheme>("dark");
  readonly notifyColor = input<JsNotifyColor>("orange");
  readonly forwardedSlots = input<Readonly<
    Record<string, TemplateRef<unknown> | undefined>
  > | null>(null);

  readonly itemClick = output<JsNavItemClickEvent>();
  readonly dropdownToggle = output<boolean>();

  protected readonly dropdownId = createUid("js-nav-drop");
  protected readonly dropdownOpen = signal(false);
  protected readonly dropOpenAbove = signal(false);
  protected readonly dropAlignRight = signal(false);
  protected readonly dropOffsetX = signal(0);
  protected readonly activeDropTab = signal<number | string | null>(0);

  protected readonly boundClose = (opts?: { restoreFocus?: boolean }) =>
    this.closeDropdown(opts);

  private readonly rootRef = viewChild<ElementRef<HTMLElement>>("rootRef");
  private readonly triggerRef = viewChild<ElementRef<HTMLElement>>("triggerRef");
  private readonly dropRef = viewChild<ElementRef<HTMLElement>>("dropRef");
  private readonly slots = contentChildren(JsSlotDirective);

  private readonly router = inject(Router, { optional: true });
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private positionListenersAttached = false;

  protected readonly slotMap = computed(() =>
    buildSlotMap(this.slots(), this.forwardedSlots())
  );

  protected readonly isDisabled = computed(() =>
    Boolean(this.item().disabled || this.disabled())
  );
  protected readonly isActive = computed(() =>
    Boolean(this.item().active || this.active())
  );
  protected readonly isBlock = computed(() =>
    Boolean(this.item().block || this.block())
  );
  protected readonly isCircle = computed(() =>
    Boolean(this.item().circle || this.circle())
  );
  protected readonly isThumb = computed(() =>
    Boolean(this.item().thumb || this.thumb())
  );
  protected readonly resolvedSize = computed(() => this.item().size || this.size() || "md");
  protected readonly resolvedTheme = computed(
    () => this.item().theme || this.theme() || "light"
  );
  protected readonly hasDropdown = computed(() => {
    const items = this.item().items;
    return Boolean(
      (Array.isArray(items) && items.length > 0) || this.slotMap()["dropdown"]
    );
  });
  protected readonly hasNestedDropdowns = computed(() => {
    if (!this.hasDropdown()) return false;
    return (this.item().items || []).some(
      (sub) => Array.isArray(sub.items) && sub.items.length > 0
    );
  });
  protected readonly isDropTabs = computed(() =>
    Boolean(this.item().dropTabs || this.dropTabs())
  );
  protected readonly normalizedChildItems = computed<JsNavItemData[]>(() =>
    (this.item().items || []).map((sub) => this.childItemProps(sub))
  );
  protected readonly dropTabItems = computed(() =>
    (this.item().items || []).map((tab) => ({
      ...tab,
      items: Array.isArray(tab.items)
        ? tab.items.map((sub) => this.childItemProps(sub))
        : [],
    })) as unknown as JsTabItem[]
  );
  protected readonly resolvedDropSize = computed(
    () => this.item().dropSize || this.dropSize() || "auto"
  );
  protected readonly resolvedDropTheme = computed(
    () => this.item().dropTheme || this.dropTheme() || "dark"
  );
  protected readonly externalHref = computed(() => {
    const raw = this.item().linkExt || "";
    return raw && isSafeUrl(raw) ? raw : "";
  });
  protected readonly isExternal = computed(() => Boolean(this.externalHref()));
  protected readonly resolvedTo = computed(() => {
    const raw = this.item().link || this.item().route || null;
    if (typeof raw === "string" && !isSafeUrl(raw)) return null;
    return raw;
  });

  protected readonly resolvedAriaLabel = computed(() => {
    const it = this.item();
    if (it.ariaLabel) return it.ariaLabel;
    if (!it.label && it.tip) return it.tip;
    if (!it.label && it.kabob) return "More actions";
    return null;
  });

  private readonly initialDropTab = computed(
    () => this.item().dropTabSelected ?? this.dropTabSelected() ?? 0
  );

  protected readonly resolvedTag = computed(() =>
    resolveLinkTag({
      to: this.resolvedTo(),
      href: this.externalHref() || null,
      isButton: Boolean(this.item().button || this.item().onClick),
      hasDropdown: this.hasDropdown(),
    })
  );

  protected readonly resolvedButtonType = computed(() => {
    const btn = this.item().button;
    if (typeof btn === "string" && VALID_BUTTON_TYPES.has(btn)) {
      return btn;
    }
    return "button";
  });

  protected readonly resolvedHref = computed(() => {
    if (this.resolvedTag() !== "a" || this.isDisabled()) return undefined;
    if (this.externalHref()) return this.externalHref();
    return resolveRouterHref(this.router, this.resolvedTo());
  });

  protected readonly hasDataTags = computed(() => {
    const tags = this.item().tags;
    return Boolean(
      (typeof tags === "string" && tags.length > 0) ||
        (Array.isArray(tags) && tags.length > 0)
    );
  });

  protected readonly hasDataIconOrMedia = computed(() => {
    const it = this.item();
    return Boolean(it.icon || it.img || it.number != null);
  });

  protected readonly hasNotify = computed(() => {
    const it = this.item();
    return Boolean(
      this.slotMap()["notify-icon"] ||
        (it.notifyCount ?? 0) > 0 ||
        it.notifyLabel ||
        it.notifyIcon
    );
  });

  protected readonly hasDataAction = computed(() => {
    const it = this.item();
    if (it.actionIcon === false) return false;
    return Boolean(
      it.actionIcon ||
        it.linkExt ||
        it.wait ||
        it.check ||
        it.arrow ||
        this.hasDropdown() ||
        it.kabob
    );
  });

  protected readonly rootClasses = computed(() => {
    const it = this.item();
    const classes = [
      "js-nav-item",
      `js-nav-item--${this.resolvedSize()}`,
      `js-nav-item--${this.isDisabled() ? "disabled" : this.resolvedTheme()}`,
    ];
    if (it.inset || this.inset()) classes.push("js-nav-item--inset");
    if (this.isCircle()) classes.push("js-nav-item--circle");
    if (this.isThumb()) classes.push("js-nav-item--thumb");
    if (this.isBlock()) classes.push("js-nav-item--block");
    if (this.dropdownOpen()) classes.push("js-nav-item--open");
    return classes.join(" ");
  });

  protected readonly triggerClasses = computed(() => {
    const it = this.item();
    const classes = ["js-nav-item__trigger"];
    if (this.isActive()) classes.push("js-nav-item__trigger--active");
    if (it.tip) {
      classes.push("js-nav-item__trigger--tip");
      classes.push(`js-nav-item__trigger--tip-${it.tipPos || "tr"}`);
    }
    return classes.join(" ");
  });

  protected readonly dropClasses = computed(() => {
    const classes = [
      "js-nav-item__drop",
      `js-nav-item__drop--${this.resolvedDropSize()}`,
      `js-nav-item__drop--${this.resolvedDropTheme()}`,
    ];
    if (this.dropAlignRight()) classes.push("js-nav-item__drop--right");
    if (this.dropOpenAbove()) classes.push("js-nav-item__drop--above");
    if (!this.hasNestedDropdowns()) classes.push("js-nav-item__drop--scrollable");
    if (this.child()) classes.push("js-nav-item__drop--child");
    return classes.join(" ");
  });

  private readonly onDocumentClickBound = (event: MouseEvent) =>
    this.onDocumentClick(event);
  private readonly updatePlacementBound = () => this.updateDropdownPlacement();

  constructor() {
    effect(() => {
      this.activeDropTab.set(this.initialDropTab());
    });

    effect(() => {
      const preferRight = Boolean(this.item().dropRight || this.dropRight());
      if (!this.dropdownOpen()) {
        this.dropAlignRight.set(preferRight);
      }
    });

    effect(() => {
      // Recompute placement when switching tabs while dropdown is open
      this.activeDropTab();
      if (this.dropdownOpen()) {
        queueMicrotask(() => this.updateDropdownPlacement());
      }
    });

    this.destroyRef.onDestroy(() => {
      this.removePositionListeners();
    });
  }

  protected childItemProps(sub: JsNavItemData): JsNavItemData {
    if (sub.items && sub.items.length && sub.actionIcon === undefined) {
      return { ...sub, actionIcon: "caret-right" };
    }
    return sub;
  }

  private updateDropdownPlacement(): void {
    if (!this.dropdownOpen()) return;
    const triggerEl = this.triggerRef()?.nativeElement;
    const dropEl = this.dropRef()?.nativeElement;
    const { openAbove, alignRight, offsetX } = computeDropdownPlacement(
      triggerEl,
      dropEl,
      {
        preferRight: Boolean(this.item().dropRight || this.dropRight()),
      }
    );
    this.dropOpenAbove.set(this.dropAbove() || openAbove);
    this.dropAlignRight.set(alignRight);
    this.dropOffsetX.set(offsetX);
  }

  private addPositionListeners(): void {
    if (!isPlatformBrowser(this.platformId) || this.positionListenersAttached) return;
    this.doc.addEventListener("click", this.onDocumentClickBound);
    window.addEventListener("resize", this.updatePlacementBound, { passive: true });
    window.addEventListener("scroll", this.updatePlacementBound, {
      passive: true,
      capture: true,
    });
    this.positionListenersAttached = true;
  }

  private removePositionListeners(): void {
    if (!isPlatformBrowser(this.platformId) || !this.positionListenersAttached) return;
    this.doc.removeEventListener("click", this.onDocumentClickBound);
    window.removeEventListener("resize", this.updatePlacementBound);
    window.removeEventListener("scroll", this.updatePlacementBound, {
      capture: true,
    });
    this.positionListenersAttached = false;
  }

  openDropdown(focusTarget: "none" | "first" | "last" = "none"): void {
    if (!this.hasDropdown() || this.isDisabled()) return;
    this.dropOpenAbove.set(this.dropAbove());
    this.dropAlignRight.set(Boolean(this.item().dropRight || this.dropRight()));
    this.dropOffsetX.set(0);
    this.dropdownOpen.set(true);
    this.dropdownToggle.emit(true);
    this.addPositionListeners();
    queueMicrotask(() => {
      this.updateDropdownPlacement();
      if (focusTarget !== "none") {
        this.focusMenuItem(focusTarget);
      }
    });
  }

  closeDropdown({ restoreFocus = false }: { restoreFocus?: boolean } = {}): void {
    if (!this.dropdownOpen()) return;
    this.dropdownOpen.set(false);
    this.dropOpenAbove.set(false);
    this.dropOffsetX.set(0);
    this.removePositionListeners();
    this.dropdownToggle.emit(false);
    if (restoreFocus) {
      const el = this.triggerRef()?.nativeElement;
      if (el && typeof el.focus === "function") {
        el.focus();
      }
    }
  }

  private getMenuItems(): HTMLElement[] {
    const drop = this.dropRef()?.nativeElement;
    if (!drop) return [];
    return Array.from(
      drop.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([disabled]):not([aria-disabled="true"])'
      )
    );
  }

  private focusMenuItem(position: "first" | "last"): void {
    const items = this.getMenuItems();
    if (!items.length) return;
    const target = position === "first" ? items[0] : items[items.length - 1];
    target?.focus();
  }

  toggleDropdown(): void {
    if (this.dropdownOpen()) {
      this.closeDropdown();
    } else {
      this.openDropdown();
    }
  }

  protected onTriggerClick(event: MouseEvent): void {
    if (this.isDisabled()) {
      event.preventDefault();
      return;
    }
    if (this.hasDropdown()) {
      event.preventDefault();
      this.toggleDropdown();
    } else if (this.resolvedTag() === "a" && !this.isExternal()) {
      navigateWithRouter(this.router, this.resolvedTo(), event);
    }

    const it = this.item();
    if (typeof it.onClick === "function") {
      if (
        this.resolvedTag() === "button" &&
        this.resolvedButtonType() === "button"
      ) {
        event.preventDefault();
      }
      it.onClick(event, it);
    }
    this.itemClick.emit({ event, item: it });
  }

  protected onChildClick(payload: JsNavItemClickEvent): void {
    const subItem = payload.item;
    if (!subItem || !subItem.items || !subItem.items.length) {
      const drop = this.dropRef()?.nativeElement;
      const focusInside = Boolean(
        drop && this.doc.activeElement && drop.contains(this.doc.activeElement)
      );
      this.closeDropdown({ restoreFocus: focusInside });
    }
  }

  private onDocumentClick(event: MouseEvent): void {
    if (!this.dropdownOpen()) return;
    const root = this.rootRef()?.nativeElement;
    if (root && event.target instanceof Node && !root.contains(event.target)) {
      this.closeDropdown();
    }
  }

  protected onRootKeydown(event: KeyboardEvent): void {
    if (!this.hasDropdown()) return;

    if (event.key === "Escape" && this.dropdownOpen()) {
      event.stopPropagation();
      this.closeDropdown({ restoreFocus: true });
      return;
    }

    const triggerEl = this.triggerRef()?.nativeElement;
    const activeEl = this.doc.activeElement as HTMLElement | null;

    if (!this.dropdownOpen()) {
      if (activeEl === triggerEl && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
        event.preventDefault();
        event.stopPropagation();
        this.openDropdown(event.key === "ArrowDown" ? "first" : "last");
      }
      return;
    }

    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      const menuItems = this.getMenuItems();
      if (!menuItems.length) return;
      event.preventDefault();
      event.stopPropagation();
      const idx = activeEl ? menuItems.indexOf(activeEl) : -1;
      let next = 0;
      if (event.key === "ArrowDown") {
        next = idx >= 0 ? (idx + 1) % menuItems.length : 0;
      } else if (event.key === "ArrowUp") {
        next = idx >= 0 ? (idx - 1 + menuItems.length) % menuItems.length : menuItems.length - 1;
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = menuItems.length - 1;
      }
      menuItems[next]?.focus();
    }
  }
}
