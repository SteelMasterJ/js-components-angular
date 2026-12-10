import { NgTemplateOutlet, isPlatformBrowser } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  contentChildren,
  inject,
  input,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type {
  JsCompactSize,
  JsHeadingLevel,
  JsNavItemClickEvent,
  JsNavItemData,
  JsNavItemTheme,
  JsPanelAs,
  JsPanelCaption,
  JsPanelFooter,
  JsPanelHeight,
  JsParseMarkdown,
  JsSize,
} from "../../types";
import { JS_PANEL_REFRESH_SCROLL } from "../../utils/panel-scroll.token";
import { isSafeImageUrl, isSafeUrl } from "../../utils/sanitize";
import { createUid } from "../../utils/uid";
import { JsIcon } from "../icon/icon.component";
import { JsMarkdown } from "../markdown/markdown.component";
import { JsNavItem } from "../nav-item/nav-item.component";

@Component({
  selector: "js-panel",
  standalone: true,
  imports: [JsIcon, JsMarkdown, JsNavItem, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: JS_PANEL_REFRESH_SCROLL,
      useFactory: () => {
        const panel = inject(JsPanel);
        return () => panel.setScrollHints();
      },
    },
  ],
  host: {
    "[style.--js-panel-span]": "spanVal() ?? null",
  },
  template: `
    <ng-template #panelInner>
      @if (aboveNote() || slotMap()['above']) {
        <div
          class="js-panel__above"
          [style.border-color]="backgroundColor() || null"
        >
          @if (slotMap()['above']; as aboveTpl) {
            <ng-container [ngTemplateOutlet]="aboveTpl" />
          } @else {
            <js-markdown
              class="js-panel__note"
              [parse]="shouldParse('title')"
              [val]="aboveNote()"
            />
          }
        </div>
      } @else {
        <div
          class="js-panel__above js-panel__above--projected"
          [style.border-color]="backgroundColor() || null"
        ><ng-content select="[js-above]" /></div>
      }

      @if (backgroundImage()) {
        <div class="js-panel__bg" aria-hidden="true">
          <div
            class="js-panel__bg-img"
            [class.js-panel__bg-img--padded]="backgroundImagePadded()"
            [class.js-panel__bg-img--zoom]="backgroundImageZoom()"
            [class.js-panel__bg-img--centered]="backgroundImageCentered()"
            [class.js-panel__bg-img--shade-top]="backgroundImageShadeTop()"
            [class.js-panel__bg-img--left]="backgroundPositionLeft()"
            [class.js-panel__bg-img--right]="backgroundPositionRight()"
            [style.background-image]="bgImageUrl()"
            [style.background-size]="backgroundImageSize() ? backgroundImageSize() + 'px' : null"
          ></div>
        </div>
      }

      @if (slotMap()['header']; as headerTpl) {
        <div class="js-panel__custom-header">
          <ng-container [ngTemplateOutlet]="headerTpl" />
        </div>
      } @else {
        <div class="js-panel__custom-header js-panel__custom-header--projected"><ng-content select="[js-header]" /></div>
      }

      @if (hasTitleBar()) {
        <header
          [class]="'js-panel__title js-panel__title--' + titleSize()"
          [class.js-panel__title--dark]="titleDark()"
          [class.js-panel__title--transparent]="titleBackgroundTransparent()"
        >
          @if (icon() || img() || title() || slotMap()['icon']) {
            <div class="js-panel__heading-group">
              <span class="js-panel__icon js-slot-projected"><ng-content select="[js-icon]" /></span>
              @if (slotMap()['icon']; as iconTpl) {
                <span class="js-panel__icon js-slot-fallback">
                  <ng-container [ngTemplateOutlet]="iconTpl" />
                </span>
              } @else if (icon()) {
                <span class="js-panel__icon js-slot-fallback">
                  <js-icon [name]="icon()" />
                </span>
              }

              @if (img()) {
                <span class="js-panel__thumb">
                  <img [src]="img()" [alt]="resolvedImgAlt()" loading="lazy" />
                </span>
              }

              @if (title()) {
                @switch (headingLevel()) {
                  @case (1) {
                    <h1 [id]="titleId" class="js-panel__heading" [attr.data-test-id]="titleTestId() || null">
                      <js-markdown [parse]="shouldParse('title')" [val]="title()" />
                    </h1>
                  }
                  @case (2) {
                    <h2 [id]="titleId" class="js-panel__heading" [attr.data-test-id]="titleTestId() || null">
                      <js-markdown [parse]="shouldParse('title')" [val]="title()" />
                    </h2>
                  }
                  @case (3) {
                    <h3 [id]="titleId" class="js-panel__heading" [attr.data-test-id]="titleTestId() || null">
                      <js-markdown [parse]="shouldParse('title')" [val]="title()" />
                    </h3>
                  }
                  @case (4) {
                    <h4 [id]="titleId" class="js-panel__heading" [attr.data-test-id]="titleTestId() || null">
                      <js-markdown [parse]="shouldParse('title')" [val]="title()" />
                    </h4>
                  }
                  @case (5) {
                    <h5 [id]="titleId" class="js-panel__heading" [attr.data-test-id]="titleTestId() || null">
                      <js-markdown [parse]="shouldParse('title')" [val]="title()" />
                    </h5>
                  }
                  @default {
                    <h6 [id]="titleId" class="js-panel__heading" [attr.data-test-id]="titleTestId() || null">
                      <js-markdown [parse]="shouldParse('title')" [val]="title()" />
                    </h6>
                  }
                }
              }
            </div>
          }

          @if (slotMap()['headerLeft']; as hlTpl) {
            <div class="js-panel__header-left">
              <ng-container [ngTemplateOutlet]="hlTpl" />
            </div>
          } @else {
            <div class="js-panel__header-left js-panel__slot-projected"><ng-content select="[js-header-left]" /></div>
          }

          @if (slotMap()['headerRight']; as hrTpl) {
            <div class="js-panel__header-right">
              <ng-container [ngTemplateOutlet]="hrTpl" />
            </div>
          } @else {
            <div class="js-panel__header-right js-panel__slot-projected"><ng-content select="[js-header-right]" /></div>
          }

          @if (slotMap()['subActions']; as saTpl) {
            <div class="js-panel__sub-actions">
              <ng-container [ngTemplateOutlet]="saTpl" />
            </div>
          } @else {
            <div class="js-panel__sub-actions js-panel__slot-projected"><ng-content select="[js-sub-actions]" /></div>
          }
        </header>
      }

      @if (banner() || notify()) {
        <div class="js-panel__above-text">
          @if (banner()) {
            <div
              class="js-panel__banner"
              [class.js-panel__banner--dark]="bannerDark()"
            >
              <js-markdown [parse]="shouldParse('banner')" [val]="banner()" />
            </div>
          }
          @if (notify()) {
            <div
              class="js-panel__notify"
              [class.js-panel__notify--dark]="notifyDark()"
            >
              <span>{{ notify() }}</span>
              <js-icon name="bell" />
            </div>
          }
        </div>
      }

      <div class="js-panel__content-wrap">
        <div
          #contentRef
          [attr.tabindex]="isScrollableContainer() ? 0 : null"
          [attr.role]="isScrollableContainer() ? 'region' : null"
          [attr.aria-label]="isScrollableContainer() ? (title() || 'Scrollable panel content') : null"
          [class]="'js-panel__content js-panel__content--' + height()"
          [class.js-panel__content--no-scroll]="scroll() === false"
          [class.js-panel__content--hide-scrollbars]="!scrollbars()"
          [class.js-panel__content--scroll-y]="contentScrollY()"
          [class.js-panel__content--scroll-x]="contentScrollX()"
          (scroll)="setScrollHints()"
        >
          <ng-content />
        </div>

        @if (showScrollUp()) {
          <button
            type="button"
            class="js-panel__scroll-btn js-panel__scroll-btn--up"
            aria-label="Scroll content up"
            (click)="nudgeScroll('y', -1)"
          >
            <js-icon name="chevron-up" />
          </button>
        }
        @if (showScrollDown()) {
          <button
            type="button"
            class="js-panel__scroll-btn js-panel__scroll-btn--down"
            aria-label="Scroll content down"
            (click)="nudgeScroll('y', 1)"
          >
            <js-icon name="chevron-down" />
          </button>
        }
        @if (showScrollLeft()) {
          <button
            type="button"
            class="js-panel__scroll-btn js-panel__scroll-btn--left"
            aria-label="Scroll content left"
            (click)="nudgeScroll('x', -1)"
          >
            <js-icon name="chevron-left" />
          </button>
        }
        @if (showScrollRight()) {
          <button
            type="button"
            class="js-panel__scroll-btn js-panel__scroll-btn--right"
            aria-label="Scroll content right"
            (click)="nudgeScroll('x', 1)"
          >
            <js-icon name="chevron-right" />
          </button>
        }

        @if (primaryAction(); as action) {
          @if (isCenteredAction()) {
            <js-nav-item
              class="js-panel__action js-panel__action--centered"
              [size]="primaryActionSize(action)"
              [circle]="!!action.circle"
              [theme]="primaryActionTheme(action)"
              [item]="action"
              (itemClick)="actionClick.emit($event)"
            />
          }
        }
      </div>

      @if (primaryAction(); as action) {
        @if (!isCenteredAction()) {
          <js-nav-item
            class="js-panel__action"
            [size]="primaryActionSize(action)"
            [circle]="!!action.circle"
            [theme]="primaryActionTheme(action)"
            [item]="action"
            (itemClick)="actionClick.emit($event)"
          />
        }
      }

      @if (caption(); as cap) {
        @if (captionHref(); as href) {
          <a
            [attr.href]="href"
            [attr.target]="captionIsExternal() ? '_blank' : null"
            [attr.rel]="captionIsExternal() ? 'noopener noreferrer' : null"
            class="js-panel__caption"
            [class.js-panel__caption--dark]="!!cap.dark"
          >
            <span class="js-panel__caption-text">
              <js-markdown [parse]="shouldParse('caption')" [val]="cap.label" />
            </span>
          </a>
        } @else {
          <div
            class="js-panel__caption"
            [class.js-panel__caption--dark]="!!cap.dark"
          >
            <span class="js-panel__caption-text">
              <js-markdown [parse]="shouldParse('caption')" [val]="cap.label" />
            </span>
          </div>
        }
      }

      @if (slotMap()['footer']; as footerTpl) {
        <footer class="js-panel__footer">
          <ng-container [ngTemplateOutlet]="footerTpl" />
        </footer>
      } @else if (footer(); as ftr) {
        <footer class="js-panel__footer">
          @if (ftr.link || ftr.linkExt) {
            <a
              [attr.href]="ftr.link || ftr.linkExt"
              [attr.target]="footerIsExternal() ? '_blank' : null"
              [attr.rel]="footerIsExternal() ? 'noopener noreferrer' : null"
              class="js-panel__footer-link"
            >
              @if (ftr.icon) {
                <js-icon [name]="ftr.icon" />
              }
              <js-markdown [parse]="shouldParse('footer')" [val]="ftr.label" />
            </a>
          } @else {
            <span class="js-panel__footer-text">
              @if (ftr.icon) {
                <js-icon [name]="ftr.icon" />
              }
              <span>{{ ftr.label }}</span>
            </span>
          }
        </footer>
      } @else {
        <footer class="js-panel__footer js-panel__slot-projected"><ng-content select="[js-footer]" /></footer>
      }
    </ng-template>

    @switch (this.as()) {
      @case ('article') {
        <article
          [id]="panelId"
          [attr.aria-labelledby]="title() ? titleId : null"
          [class]="rootClasses()"
          [style.background-color]="backgroundColor() || null"
        >
          <ng-container [ngTemplateOutlet]="panelInner" />
        </article>
      }
      @case ('div') {
        <div
          [id]="panelId"
          [class]="rootClasses()"
          [style.background-color]="backgroundColor() || null"
        >
          <ng-container [ngTemplateOutlet]="panelInner" />
        </div>
      }
      @case ('aside') {
        <aside
          [id]="panelId"
          [attr.aria-labelledby]="title() ? titleId : null"
          [class]="rootClasses()"
          [style.background-color]="backgroundColor() || null"
        >
          <ng-container [ngTemplateOutlet]="panelInner" />
        </aside>
      }
      @default {
        <section
          [id]="panelId"
          [attr.aria-labelledby]="title() ? titleId : null"
          [class]="rootClasses()"
          [style.background-color]="backgroundColor() || null"
        >
          <ng-container [ngTemplateOutlet]="panelInner" />
        </section>
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      width: 100%;
      min-width: 0;
      grid-column: var(--js-panel-span, auto);
    }

    @media (max-width: 640px) {
      :host {
        grid-column: 1 / -1;
      }
    }

    .js-panel {
      position: relative;
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      width: 100%;
      height: 100%;
      min-width: 0;
      box-sizing: border-box;
      font-family: var(--js-font-family);
      line-height: var(--js-line-height);
      color: var(--js-color-text);
      background-color: var(--js-color-surface);
      border: 1px solid var(--js-color-border);
      border-radius: var(--js-radius-lg);
      text-align: left;
    }

    .js-panel--hover .js-panel__action {
      opacity: 0;
    }

    .js-panel--hover:hover .js-panel__action,
    .js-panel--hover:focus-within .js-panel__action {
      opacity: 1;
    }

    @media (hover: none) {
      .js-panel--hover .js-panel__action {
        opacity: 1;
      }
    }

    .js-panel--cover-link {
      overflow: hidden;
    }

    .js-panel__above {
      position: absolute;
      z-index: 2;
      top: 0;
      left: 50%;
      transform: translate(-50%, -50%);
      background-color: var(--js-color-surface);
      border: 2px solid var(--js-color-border);
      border-radius: var(--js-radius-pill);
      padding: 0.15rem 0.9rem;
      font-size: var(--js-font-size-sm);
      font-weight: 600;
      white-space: nowrap;
      max-width: calc(100% - 2rem);
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .js-panel__above--projected:empty,
    .js-panel__custom-header--projected:empty,
    .js-panel__slot-projected:empty {
      display: none;
    }

    .js-panel__bg {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      overflow: hidden;
      pointer-events: none;
    }

    .js-panel__bg-img {
      position: absolute;
      inset: 0;
      background-size: cover;
      background-position: center top;
      background-repeat: no-repeat;
      transition: transform 320ms ease;
    }

    .js-panel:hover .js-panel__bg-img--zoom {
      transform: scale(1.08);
    }

    @media (prefers-reduced-motion: reduce) {
      .js-panel__bg-img {
        transition: none;
      }

      .js-panel:hover .js-panel__bg-img--zoom {
        transform: none;
      }

      .js-panel__content {
        scroll-behavior: auto;
      }
    }

    .js-panel__bg-img--left {
      background-position: left top;
    }

    .js-panel__bg-img--right {
      background-position: right top;
    }

    .js-panel__bg-img--centered {
      background-position: center center;
    }

    .js-panel__bg-img--padded {
      inset: var(--js-space-4);
      background-size: contain;
    }

    .js-panel__bg-img--shade-top::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(
        to bottom,
        rgba(0, 0, 0, 0.65) 0%,
        rgba(0, 0, 0, 0.15) 45%,
        transparent 100%
      );
    }

    .js-panel__custom-header {
      position: relative;
      z-index: 1;
      border-radius: var(--js-radius-lg) var(--js-radius-lg) 0 0;
      overflow: hidden;
    }

    .js-panel__title {
      position: relative;
      z-index: 1;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--js-space-3);
      padding: var(--js-space-3) var(--js-space-4);
      background-color: var(--js-color-surface-alt);
      border-bottom: 1px solid var(--js-color-divider);
      border-radius: var(--js-radius-lg) var(--js-radius-lg) 0 0;
    }

    .js-panel__title--transparent {
      background-color: transparent;
      border-bottom-color: transparent;
      color: var(--js-color-text-inverse);
    }

    .js-panel__title--dark,
    .js-panel__title--dark.js-panel__title--transparent {
      color: var(--js-color-text);
    }

    .js-panel__heading-group {
      display: flex;
      align-items: center;
      gap: var(--js-space-3);
      min-width: 0;
      flex: 1 1 auto;
    }

    .js-panel__icon {
      display: inline-flex;
      align-items: center;
      font-size: 1.25em;
      flex-shrink: 0;
    }

    .js-panel__thumb {
      width: 2.75rem;
      height: 2.75rem;
      border-radius: var(--js-radius-sm);
      overflow: hidden;
      flex-shrink: 0;
      background-color: var(--js-color-surface-hover);
    }

    .js-panel__thumb > img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .js-panel__heading {
      margin: 0;
      font-size: var(--js-font-size-lg);
      font-weight: 700;
      line-height: 1.25;
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .js-panel__title--sm .js-panel__heading {
      font-size: var(--js-font-size-md);
    }

    .js-panel__title--sm .js-panel__thumb {
      width: 2rem;
      height: 2rem;
    }

    .js-panel__title--lg .js-panel__heading {
      font-size: var(--js-font-size-xl);
    }

    .js-panel__header-left,
    .js-panel__header-right,
    .js-panel__sub-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--js-space-2);
    }

    .js-panel__header-right,
    .js-panel__sub-actions {
      margin-inline-start: auto;
    }

    .js-panel__above-text {
      position: relative;
      z-index: 1;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--js-space-2);
      padding: var(--js-space-2) var(--js-space-4) 0;
      font-size: var(--js-font-size-sm);
      font-weight: 500;
    }

    .js-panel__banner--dark,
    .js-panel__notify--dark {
      color: var(--js-color-text-inverse);
    }

    .js-panel__notify {
      display: inline-flex;
      align-items: center;
      gap: var(--js-space-1);
      margin-inline-start: auto;
      font-style: italic;
    }

    .js-panel__content-wrap {
      position: relative;
      z-index: 1;
      flex: 1 1 auto;
      min-width: 0;
    }

    .js-panel--centered-action .js-panel__content-wrap {
      min-height: 9.5rem;
    }

    .js-panel__content {
      padding: var(--js-space-4);
      scroll-behavior: smooth;
      overflow: auto;
    }

    .js-panel__content:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: -2px;
    }

    .js-panel__content--sm {
      min-height: 3rem;
      max-height: 7rem;
    }

    .js-panel__content--md {
      min-height: 3rem;
      max-height: 15rem;
    }

    .js-panel__content--lg {
      min-height: 8rem;
      max-height: 22rem;
    }

    .js-panel__content--xl {
      min-height: 12rem;
      max-height: 28rem;
    }

    .js-panel__content--auto,
    .js-panel__content--no-scroll {
      max-height: none;
      overflow: visible;
    }

    .js-panel__content--hide-scrollbars {
      scrollbar-width: none;
      -ms-overflow-style: none;
    }

    .js-panel__content--hide-scrollbars::-webkit-scrollbar {
      display: none;
    }

    .js-panel__scroll-btn {
      position: absolute;
      z-index: 3;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: var(--js-touch-min);
      min-height: var(--js-touch-min);
      border: 0;
      border-radius: var(--js-radius-pill);
      background-color: color-mix(in srgb, var(--js-color-surface-dark) 80%, transparent);
      color: var(--js-color-text-inverse);
      box-shadow: var(--js-shadow-sm);
      cursor: pointer;
      transition: background-color var(--js-transition-fast),
        opacity var(--js-transition-fast);
    }

    .js-panel__scroll-btn:hover {
      background-color: var(--js-color-surface-dark);
    }

    .js-panel__scroll-btn:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: var(--js-focus-offset);
    }

    .js-panel__scroll-btn--up {
      top: var(--js-space-2);
      left: 50%;
      transform: translateX(-50%);
    }

    .js-panel__scroll-btn--down {
      bottom: var(--js-space-2);
      left: 50%;
      transform: translateX(-50%);
    }

    .js-panel__scroll-btn--left {
      left: var(--js-space-2);
      top: 50%;
      transform: translateY(-50%);
    }

    .js-panel__scroll-btn--right {
      right: var(--js-space-2);
      top: 50%;
      transform: translateY(-50%);
    }

    .js-panel__action {
      position: relative;
      z-index: 1;
      margin: var(--js-space-2) var(--js-space-4);
      transition: opacity var(--js-transition-base);
    }

    .js-panel__action--centered {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      margin: 0;
    }

    .js-panel__caption {
      position: relative;
      z-index: 1;
      display: inline-flex;
      padding: 0 var(--js-space-4) var(--js-space-3);
      text-decoration: none;
    }

    .js-panel__caption-text {
      font-size: var(--js-font-size-sm);
      color: var(--js-color-text);
      background-color: color-mix(in srgb, var(--js-color-surface) 82%, transparent);
      padding: 0.2rem 0.75rem;
      border-radius: var(--js-radius-pill);
    }

    .js-panel__caption--dark .js-panel__caption-text {
      color: var(--js-color-text-inverse);
      background-color: color-mix(in srgb, var(--js-color-surface-dark) 75%, transparent);
    }

    .js-panel__caption:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: var(--js-focus-offset);
    }

    .js-panel__footer {
      position: relative;
      z-index: 1;
      padding: var(--js-space-3) var(--js-space-4);
      border-top: 1px solid var(--js-color-divider);
      text-align: center;
      font-size: var(--js-font-size-sm);
      font-weight: 500;
    }

    .js-panel__footer-link,
    .js-panel__footer-text {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--js-space-2);
    }

    .js-panel__footer-link {
      color: var(--js-color-primary);
      text-decoration: none;
    }

    .js-panel__footer-link:hover {
      color: var(--js-color-primary-hover);
      text-decoration: underline;
    }

    .js-panel__footer-link:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: var(--js-focus-offset);
      border-radius: 2px;
    }

    .js-panel--compact .js-panel__title,
    .js-panel--compact .js-panel__content,
    .js-panel--compact .js-panel__footer {
      padding: var(--js-space-2) var(--js-space-3);
    }
  `,
})
export class JsPanel {
  readonly as = input<JsPanelAs>("section");
  readonly headingLevel = input<JsHeadingLevel>(2);
  readonly title = input<string>("");
  readonly titleTestId = input<string>("");
  readonly titleDark = input<boolean>(false);
  readonly titleSize = input<JsCompactSize>("md");
  readonly aboveNote = input<string>("");
  readonly banner = input<string>("");
  readonly bannerDark = input<boolean>(true);
  readonly notify = input<string>("");
  readonly notifyDark = input<boolean>(true);
  readonly footer = input<JsPanelFooter | null>(null);
  readonly icon = input<string>("");
  readonly img = input<string>("");
  readonly imgAlt = input<string>("");
  readonly titleBackgroundTransparent = input<boolean>(false);
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly height = input<JsPanelHeight>("md");
  readonly scroll = input<boolean>(true);
  readonly compact = input<boolean>(false);
  readonly scrollbars = input<boolean>(false);
  readonly scrollHint = input<boolean>(true);
  readonly backgroundImage = input<string>("");
  readonly backgroundImagePadded = input<boolean>(false);
  readonly backgroundImageCentered = input<boolean>(false);
  readonly backgroundImageShadeTop = input<boolean>(false);
  readonly backgroundImageZoom = input<boolean>(false);
  readonly backgroundColor = input<string>("");
  readonly backgroundImageSize = input<number | null>(null);
  readonly backgroundPositionLeft = input<boolean>(false);
  readonly backgroundPositionRight = input<boolean>(false);
  readonly primaryAction = input<JsNavItemData | null>(null);
  readonly primaryActionHover = input<boolean>(false);
  readonly primaryActionCoverLink = input<boolean>(false);
  readonly caption = input<JsPanelCaption | null>(null);
  readonly span = input<string | number>("1");

  readonly actionClick = output<JsNavItemClickEvent>();

  protected readonly panelId = createUid("js-panel");
  protected readonly titleId = createUid("js-panel-title");

  protected readonly contentScrollX = signal(false);
  protected readonly contentScrollY = signal(false);
  private readonly contentScrolledLeft = signal(true);
  private readonly contentScrolledRight = signal(true);
  private readonly contentScrolledTop = signal(true);
  private readonly contentScrolledBottom = signal(true);

  private readonly contentRef = viewChild<ElementRef<HTMLElement>>("contentRef");
  private readonly slots = contentChildren(JsSlotDirective);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private resizeObserver: ResizeObserver | null = null;
  private readonly onResizeBound = () => this.setScrollHints();

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));

  protected readonly hasTitleBar = computed(() =>
    Boolean(
      this.icon() ||
        this.img() ||
        this.title() ||
        this.slotMap()["icon"] ||
        this.slotMap()["headerLeft"] ||
        this.slotMap()["headerRight"] ||
        this.slotMap()["subActions"]
    )
  );

  protected readonly resolvedImgAlt = computed(() => {
    if (this.imgAlt()) return this.imgAlt();
    return this.title() ? "" : "Panel image";
  });

  protected readonly spanVal = computed(() => {
    const s = this.span();
    if (s === "all") return "1 / -1";
    return s && String(s) !== "1" ? `span ${s}` : undefined;
  });

  protected readonly bgImageUrl = computed(() => {
    const raw = String(this.backgroundImage() || "").trim();
    if (!raw || !isSafeImageUrl(raw)) return null;
    const escaped = raw
      .replace(/[\r\n]/g, "")
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"');
    return `url("${escaped}")`;
  });

  protected readonly captionHref = computed(() => {
    const cap = this.caption();
    const raw = cap?.link || cap?.linkExt || "";
    return raw && isSafeUrl(raw) ? raw : null;
  });

  protected readonly captionIsExternal = computed(() => {
    const cap = this.caption();
    return Boolean(cap && (cap.ext === "_blank" || cap.linkExt));
  });

  protected readonly footerIsExternal = computed(() => {
    const ftr = this.footer();
    return Boolean(ftr && (ftr.ext === "_blank" || ftr.linkExt));
  });

  protected readonly isScrollableContainer = computed(() =>
    Boolean(this.scroll() && this.height() !== "auto")
  );

  protected readonly showScrollDown = computed(
    () =>
      this.scrollHint() &&
      this.scroll() &&
      !this.contentScrolledBottom() &&
      this.contentScrollY()
  );

  protected readonly showScrollUp = computed(
    () =>
      this.scrollHint() &&
      this.scroll() &&
      !this.contentScrolledTop() &&
      this.contentScrollY()
  );

  protected readonly showScrollLeft = computed(
    () =>
      this.scrollHint() &&
      this.scroll() &&
      !this.contentScrolledLeft() &&
      this.contentScrollX()
  );

  protected readonly showScrollRight = computed(
    () =>
      this.scrollHint() &&
      this.scroll() &&
      !this.contentScrolledRight() &&
      this.contentScrollX()
  );

  protected readonly isCenteredAction = computed(() => {
    const a = this.primaryAction();
    return Boolean(a && (a.circle || a.pill));
  });

  protected readonly rootClasses = computed(() => {
    const classes = ["js-panel"];
    if (this.primaryActionCoverLink()) classes.push("js-panel--cover-link");
    if (this.primaryActionHover()) classes.push("js-panel--hover");
    if (this.compact()) classes.push("js-panel--compact");
    if (this.backgroundImage()) classes.push("js-panel--has-bg");
    if (this.isCenteredAction()) classes.push("js-panel--centered-action");
    return classes.join(" ");
  });

  constructor() {
    afterNextRender(() => {
      if (!this.scrollHint() || !isPlatformBrowser(this.platformId)) return;
      this.setScrollHints();
      const contentEl = this.contentRef()?.nativeElement;
      if (typeof ResizeObserver !== "undefined" && contentEl) {
        this.resizeObserver = new ResizeObserver(() => this.setScrollHints());
        this.resizeObserver.observe(contentEl);
      } else {
        window.addEventListener("resize", this.onResizeBound, { passive: true });
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.resizeObserver) {
        this.resizeObserver.disconnect();
        this.resizeObserver = null;
      }
      if (isPlatformBrowser(this.platformId)) {
        window.removeEventListener("resize", this.onResizeBound);
      }
    });
  }

  protected shouldParse(section: string): boolean {
    const pm = this.parseMarkdown();
    if (typeof pm === "boolean") return pm;
    const str = String(pm || "");
    return str === "*" || str.includes(section);
  }

  protected primaryActionSize(action: JsNavItemData): JsSize {
    if (action.size) return action.size;
    return action.circle || action.pill ? "md" : "lg";
  }

  protected primaryActionTheme(action: JsNavItemData): JsNavItemTheme {
    if (action.theme) return action.theme;
    return action.dark || action.circle ? "dark-xray" : "light-xray";
  }

  protected nudgeScroll(dir: "x" | "y", direction: -1 | 1): void {
    if (!isPlatformBrowser(this.platformId)) return;
    queueMicrotask(() => {
      const c = this.contentRef()?.nativeElement;
      if (!c) return;
      if (dir === "x") c.scrollLeft += c.clientWidth * 0.8 * direction;
      if (dir === "y") c.scrollTop += c.clientHeight * 0.8 * direction;
    });
  }

  setScrollHints(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    queueMicrotask(() => {
      const c = this.contentRef()?.nativeElement;
      if (!c) return;
      this.contentScrollX.set(c.scrollWidth > c.clientWidth + 1);
      this.contentScrollY.set(c.scrollHeight > c.clientHeight + 1);
      this.contentScrolledLeft.set(c.scrollLeft < 1);
      this.contentScrolledRight.set(
        Math.abs(c.scrollWidth - c.clientWidth - c.scrollLeft) < 2
      );
      this.contentScrolledTop.set(c.scrollTop < 1);
      this.contentScrolledBottom.set(
        Math.abs(c.scrollHeight - c.clientHeight - c.scrollTop) < 2
      );
    });
  }
}
