import { NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  inject,
  input,
} from "@angular/core";
import { Router } from "@angular/router";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type {
  JsCompactSize,
  JsDropSize,
  JsHeadingLevel,
  JsNavItemData,
  JsParseMarkdown,
  JsTheme,
  JsTitleBarCrumb,
} from "../../types";
import { navigateWithRouter, resolveRouterHref } from "../../utils/router";
import { isSafeUrl } from "../../utils/sanitize";
import { JsIcon } from "../icon/icon.component";
import { JsMarkdown } from "../markdown/markdown.component";
import { JsNavItem } from "../nav-item/nav-item.component";
import { JsPanelNav } from "../panel-nav/panel-nav.component";

@Component({
  selector: "js-title-bar",
  standalone: true,
  imports: [JsIcon, JsMarkdown, JsNavItem, JsPanelNav, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="js-title-bar"
      [class.js-title-bar--dark]="dark()"
      [class.js-title-bar--bg]="!!background()"
      [class.js-title-bar--drop]="hasDrop()"
    >
      @if (crumbs().length) {
        <nav class="js-title-bar__crumbs" aria-label="Breadcrumb">
          <ol class="js-title-bar__crumb-list">
            @for (crumb of crumbs(); track crumb.id != null ? crumb.id : $index; let i = $index) {
              <li class="js-title-bar__crumb">
                @if (i === crumbs().length - 1) {
                  <span class="js-title-bar__crumb-current" aria-current="page">
                    <js-markdown [parse]="shouldParse('crumbs')" [val]="crumb.label" />
                  </span>
                } @else if (crumbHref(crumb); as href) {
                  <a
                    class="js-title-bar__crumb-link"
                    [attr.href]="href"
                    [attr.target]="crumb.linkExt ? '_blank' : null"
                    [attr.rel]="crumb.linkExt ? 'noopener noreferrer' : null"
                    (click)="onCrumbClick($event, crumb)"
                  >
                    <js-markdown [parse]="shouldParse('crumbs')" [val]="crumb.label" />
                  </a>
                } @else {
                  <span class="js-title-bar__crumb-text">
                    <js-markdown [parse]="shouldParse('crumbs')" [val]="crumb.label" />
                  </span>
                }
              </li>
            }
          </ol>
        </nav>
      }

      <div
        class="js-title-bar__inner"
        [style.background]="background() || null"
      >
        <div class="js-title-bar__heading-wrap">
          @if (img() && !hasDrop()) {
            <span
              class="js-title-bar__thumb"
              [class.js-title-bar__thumb--lg]="!!resolvedSubTitle()"
            >
              <img [src]="img()" [alt]="imgAlt() || ''" loading="lazy" />
            </span>
          }

          <span
            class="js-title-bar__icon js-slot-projected"
            [class.js-title-bar__icon--lg]="!!resolvedSubTitle()"
          ><ng-content select="[js-icon]" /></span>

          @if (!hasDrop()) {
            @if (slotMap()['icon']; as iconTpl) {
              <span
                class="js-title-bar__icon js-slot-fallback"
                [class.js-title-bar__icon--lg]="!!resolvedSubTitle()"
              >
                <ng-container [ngTemplateOutlet]="iconTpl" />
              </span>
            } @else if (icon()) {
              <span
                class="js-title-bar__icon js-slot-fallback"
                [class.js-title-bar__icon--lg]="!!resolvedSubTitle()"
              >
                <js-icon [name]="icon()" />
              </span>
            }
          }

          @if (hasDrop()) {
            <div class="js-title-bar__heading js-title-bar__heading--drop">
              @switch (headingLevel()) {
                @case (2) { <h2 class="js-sr-only">{{ resolvedTitle() }}</h2> }
                @case (3) { <h3 class="js-sr-only">{{ resolvedTitle() }}</h3> }
                @case (4) { <h4 class="js-sr-only">{{ resolvedTitle() }}</h4> }
                @case (5) { <h5 class="js-sr-only">{{ resolvedTitle() }}</h5> }
                @case (6) { <h6 class="js-sr-only">{{ resolvedTitle() }}</h6> }
                @default { <h1 class="js-sr-only">{{ resolvedTitle() }}</h1> }
              }
              <js-nav-item
                [theme]="dark() ? 'headingdark' : 'heading'"
                [dropTabs]="dropTabs()"
                [dropSize]="dropSize()"
                [dropTheme]="dropTheme()"
                [dropTabSelected]="dropTabSelected()"
                [parseMarkdown]="parseMarkdown()"
                [wrap]="true"
                [item]="dropNavItem()"
                [forwardedSlots]="dropIconSlot()"
              />
            </div>
          } @else {
            <ng-template #headingBody>
              <span class="js-title-bar__text">
                <span class="js-title-bar__title">
                  <js-markdown [parse]="shouldParse('title')" [val]="resolvedTitle()" />
                </span>
                @if (resolvedSubTitle()) {
                  <span class="js-title-bar__subtitle">
                    <js-markdown [parse]="shouldParse('subTitle')" [val]="resolvedSubTitle()" />
                  </span>
                }
              </span>
            </ng-template>

            @switch (headingLevel()) {
              @case (2) {
                <h2 class="js-title-bar__heading"><ng-container [ngTemplateOutlet]="headingBody" /></h2>
              }
              @case (3) {
                <h3 class="js-title-bar__heading"><ng-container [ngTemplateOutlet]="headingBody" /></h3>
              }
              @case (4) {
                <h4 class="js-title-bar__heading"><ng-container [ngTemplateOutlet]="headingBody" /></h4>
              }
              @case (5) {
                <h5 class="js-title-bar__heading"><ng-container [ngTemplateOutlet]="headingBody" /></h5>
              }
              @case (6) {
                <h6 class="js-title-bar__heading"><ng-container [ngTemplateOutlet]="headingBody" /></h6>
              }
              @default {
                <h1 class="js-title-bar__heading"><ng-container [ngTemplateOutlet]="headingBody" /></h1>
              }
            }
          }
        </div>

        @if (slotMap()['actions']; as actionsTpl) {
          <div class="js-title-bar__actions">
            <ng-container [ngTemplateOutlet]="actionsTpl" />
          </div>
        } @else if (buttons().length) {
          <div class="js-title-bar__actions">
            <js-panel-nav
              [ariaLabel]="actionsAriaLabel()"
              [size]="buttonSize()"
              [items]="buttons()"
              layout="rows"
              [parseMarkdown]="parseMarkdown()"
            />
          </div>
        } @else {
          <div class="js-title-bar__actions js-title-bar__slot-projected"><ng-content select="[js-actions]" /></div>
        }
      </div>

      @if (bannerLabel()) {
        <div
          class="js-title-bar__banner"
          [class.js-title-bar__banner--docked]="!!background()"
          [class.js-title-bar__banner--dark]="bannerBackgroundDark()"
          [style.background]="bannerBackground() || null"
        >
          <div class="js-title-bar__banner-text">
            <span class="js-slot-projected"><ng-content select="[js-banner-icon]" /></span>
            @if (slotMap()['banner-icon']; as bannerIconTpl) {
              <span class="js-slot-fallback">
                <ng-container [ngTemplateOutlet]="bannerIconTpl" />
              </span>
            } @else if (bannerIcon()) {
              <js-icon [name]="bannerIcon()" class="js-title-bar__banner-icon js-slot-fallback" />
            }
            <span class="js-title-bar__banner-label">{{ bannerLabel() }}</span>
          </div>
          @if (bannerButtons().length) {
            <js-panel-nav
              class="js-title-bar__banner-buttons"
              [ariaLabel]="bannerActionsAriaLabel()"
              [items]="bannerButtons()"
              layout="rows"
              size="sm"
              [parseMarkdown]="parseMarkdown()"
            />
          }
        </div>
      }

      @if (description()) {
        <p class="js-title-bar__description">{{ description() }}</p>
      }

      <div class="js-title-bar__extra js-title-bar__slot-projected"><ng-content /></div>
    </header>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }

    .js-title-bar {
      position: relative;
      font-family: var(--js-font-family);
      color: var(--js-color-text);
      margin-bottom: var(--js-space-4);
    }

    .js-title-bar__slot-projected:empty {
      display: none;
    }

    .js-title-bar__crumbs {
      margin-bottom: var(--js-space-3);
    }

    .js-title-bar__crumb-list {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.4rem;
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: var(--js-font-size-sm);
    }

    .js-title-bar__crumb {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }

    .js-title-bar__crumb:not(:last-child)::after {
      content: "/";
      content: "/" / "";
      color: var(--js-color-text-muted);
    }

    .js-title-bar__crumb-link {
      color: var(--js-color-primary);
      text-decoration: none;
      font-weight: 500;
    }

    .js-title-bar__crumb-link:hover {
      color: var(--js-color-primary-hover);
      text-decoration: underline;
    }

    .js-title-bar__crumb-link:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: var(--js-focus-offset);
      border-radius: 2px;
    }

    .js-title-bar__crumb-current {
      color: var(--js-color-text-muted);
      font-weight: 600;
    }

    .js-title-bar__inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--js-space-3);
      border-radius: var(--js-radius-lg);
    }

    .js-title-bar--bg .js-title-bar__inner {
      padding: var(--js-space-4);
    }

    .js-title-bar__heading-wrap {
      display: flex;
      align-items: center;
      gap: var(--js-space-3);
      flex: 1 1 16rem;
      min-width: 0;
    }

    .js-title-bar__icon {
      display: inline-flex;
      align-items: center;
      font-size: 1.75rem;
      flex-shrink: 0;
    }

    .js-title-bar__icon--lg {
      font-size: 2.4rem;
    }

    .js-title-bar__thumb {
      width: 3.5rem;
      height: 3.5rem;
      border-radius: var(--js-radius-md);
      overflow: hidden;
      flex-shrink: 0;
      background-color: var(--js-color-surface-alt);
    }

    .js-title-bar__thumb--lg {
      width: 4.5rem;
      height: 4.5rem;
    }

    .js-title-bar__thumb > img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .js-title-bar__heading {
      margin: 0;
      font-size: 1rem;
      min-width: 0;
      flex: 1 1 auto;
    }

    .js-title-bar__text {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      min-width: 0;
    }

    .js-title-bar__title {
      font-size: clamp(1.35rem, 3vw, 2rem);
      font-weight: 700;
      line-height: 1.15;
      overflow-wrap: anywhere;
    }

    .js-title-bar__subtitle {
      font-size: var(--js-font-size-md);
      font-weight: 500;
      opacity: 0.85;
      overflow-wrap: anywhere;
    }

    .js-title-bar__actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--js-space-2);
    }

    .js-title-bar__banner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--js-space-3);
      margin-top: var(--js-space-3);
      padding: var(--js-space-3) var(--js-space-4);
      border-radius: var(--js-radius-md);
      background-color: var(--js-color-surface);
      border: 1px solid var(--js-color-border);
    }

    .js-title-bar__banner--docked {
      margin: 0 var(--js-space-4);
      border-top: 0;
      border-radius: 0 0 var(--js-radius-md) var(--js-radius-md);
      box-shadow: inset 0 6px 8px -6px rgba(0, 0, 0, 0.14);
    }

    .js-title-bar__banner--dark {
      color: var(--js-color-text-inverse);
      border-color: var(--js-color-divider-dark);
    }

    .js-title-bar__banner-text {
      display: flex;
      align-items: center;
      gap: var(--js-space-2);
      font-size: var(--js-font-size-md);
      font-weight: 600;
      flex: 1 1 14rem;
      min-width: 0;
    }

    .js-title-bar__banner-label {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .js-title-bar__banner-icon {
      font-size: 1.15em;
    }

    .js-title-bar__description {
      margin: var(--js-space-3) 0 0;
      color: var(--js-color-text-muted);
      line-height: var(--js-line-height);
      overflow-wrap: anywhere;
    }

    .js-title-bar__extra {
      margin-top: var(--js-space-3);
    }

    .js-title-bar--dark .js-title-bar__inner {
      color: var(--js-color-text-inverse);
    }

    .js-title-bar--dark .js-title-bar__crumb-link {
      color: var(--js-color-primary-soft);
    }

    .js-title-bar--dark .js-title-bar__crumb-current,
    .js-title-bar--dark .js-title-bar__description {
      color: var(--js-color-text-inverse-muted);
    }

    @media (max-width: 600px) {
      .js-title-bar__banner--docked {
        margin: 0 var(--js-space-2);
      }
    }
  `,
})
export class JsTitleBar {
  readonly headingLevel = input<JsHeadingLevel>(1);
  readonly title = input<string>("");
  readonly subTitle = input<string>("");
  readonly label = input<string>("Title");
  readonly subLabel = input<string>("");
  readonly icon = input<string>("");
  readonly description = input<string>("");
  readonly img = input<string>("");
  readonly imgAlt = input<string>("");
  readonly background = input<string>("");
  readonly buttons = input<JsNavItemData[]>([]);
  readonly bannerLabel = input<string>("");
  readonly bannerButtons = input<JsNavItemData[]>([]);
  readonly bannerBackground = input<string>("");
  readonly bannerBackgroundDark = input<boolean>(false);
  readonly bannerIcon = input<string>("");
  readonly actionsLabel = input<string>("");
  readonly buttonSize = input<JsCompactSize>("md");
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly crumbs = input<JsTitleBarCrumb[]>([]);
  readonly drop = input<JsNavItemData[]>([]);
  readonly dropTabs = input<boolean>(false);
  readonly dropTabSelected = input<number>(0);
  readonly dropSize = input<JsDropSize>("auto");
  readonly dropTheme = input<JsTheme>("dark");
  readonly dark = input<boolean>(false);

  private readonly router = inject(Router, { optional: true });
  private readonly slots = contentChildren(JsSlotDirective);

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));
  protected readonly resolvedTitle = computed(() => this.title() || this.label());
  private readonly plainTitle = computed(() =>
    String(this.resolvedTitle() || "")
      .replace(/[*_`~#>\[\]()]/g, "")
      .replace(/\s+/g, " ")
      .trim(),
  );
  protected readonly actionsAriaLabel = computed(
    () =>
      this.actionsLabel() ||
      (this.plainTitle() ? `${this.plainTitle()} actions` : "Page actions"),
  );
  protected readonly bannerActionsAriaLabel = computed(() =>
    this.plainTitle() ? `${this.plainTitle()} banner actions` : "Banner actions",
  );
  protected readonly resolvedSubTitle = computed(
    () => this.subTitle() || this.subLabel()
  );
  protected readonly hasDrop = computed(() => this.drop().length > 0);

  protected readonly dropNavItem = computed<JsNavItemData>(() => ({
    label: this.resolvedTitle(),
    icon: this.icon(),
    subLabel: this.resolvedSubTitle(),
    items: this.drop(),
    img: this.img(),
    imgAlt: this.imgAlt(),
    actionIcon: "chevron-down",
  }));

  protected readonly dropIconSlot = computed(() => {
    const iconTpl = this.slotMap()["icon"];
    return iconTpl ? { icon: iconTpl } : null;
  });

  protected shouldParse(section: string): boolean {
    const pm = this.parseMarkdown();
    if (typeof pm === "boolean") return pm;
    const str = String(pm || "");
    return str === "*" || str.includes(section) || str.includes("label");
  }

  protected crumbHref(crumb: JsTitleBarCrumb): string | null {
    if (crumb.linkExt) {
      return isSafeUrl(crumb.linkExt) ? crumb.linkExt : null;
    }
    const to = crumb.link || crumb.route;
    if (!to) return null;
    if (typeof to === "string" && !isSafeUrl(to)) return null;
    return resolveRouterHref(this.router, to) || null;
  }

  protected onCrumbClick(event: MouseEvent, crumb: JsTitleBarCrumb): void {
    if (crumb.linkExt) return;
    const to = crumb.link || crumb.route;
    navigateWithRouter(this.router, to, event);
  }
}
