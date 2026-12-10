import { NgComponentOutlet, NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  inject,
  input,
  output,
} from "@angular/core";
import { Router } from "@angular/router";
import { JsSlotDirective, buildSlotMap } from "../../directives/js-slot.directive";
import type {
  JsCompactSize,
  JsParseMarkdown,
  JsTableCell,
  JsTableCellClickEvent,
  JsTableCellObject,
  JsTableRow,
} from "../../types";
import { navigateWithRouter, resolveRouterHref } from "../../utils/router";
import { JsIcon } from "../icon/icon.component";
import { JsMarkdown } from "../markdown/markdown.component";

@Component({
  selector: "js-table",
  standalone: true,
  imports: [JsIcon, JsMarkdown, NgComponentOutlet, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="'js-table js-table--padding-' + padding()"
      [class.js-table--striped]="striped()"
      [class.js-table--hover]="hover()"
      [class.js-table--scroll]="scroll()"
      [class.js-table--h-lines]="hLines()"
      [class.js-table--v-lines]="vLines()"
      [class.js-table--dark]="dark()"
      [class.js-table--wrap-headers]="wrapHeaders()"
      [attr.role]="scroll() ? 'region' : null"
      [attr.aria-label]="scroll() ? (caption() || ariaLabel()) : null"
      [attr.tabindex]="scroll() ? 0 : null"
    >
      <table
        class="js-table__el"
        [attr.aria-label]="!caption() ? (ariaLabel() || null) : null"
      >
        @if (caption()) {
          <caption class="js-table__caption">{{ caption() }}</caption>
        }

        <ng-template #headerCellInner let-c let-rowIndex="rowIndex" let-colIndex="colIndex">
          @if (c.component; as comp) {
            <div [class]="cellClasses(c)">
              <ng-container *ngComponentOutlet="comp; inputs: c.props || {}" />
            </div>
          } @else if (slotMap()['header-cell']; as headerTpl) {
            <ng-container
              [ngTemplateOutlet]="headerTpl"
              [ngTemplateOutletContext]="{ cell: c, rowIndex: rowIndex, colIndex: colIndex }"
            />
          } @else {
            @switch (cellTag(c)) {
              @case ('button') {
                <button
                  type="button"
                  [class]="cellClasses(c)"
                  [attr.title]="c.tip || null"
                  (click)="onCellClick($event, c, rowIndex, colIndex)"
                >
                  @if (c.label != null && c.label !== '') {
                    <js-markdown [parse]="shouldParseLabel()" [val]="'' + c.label" />
                  }
                  @if (c.icon) {
                    <js-icon [name]="c.icon" [color]="c.iconColor || ''" />
                  }
                  @if (c.auxText) {
                    <span class="js-table__aux">{{ c.auxText }}</span>
                  }
                </button>
              }
              @case ('a') {
                <a
                  [class]="cellClasses(c)"
                  [attr.title]="c.tip || null"
                  [attr.href]="cellHref(c) ?? null"
                  [attr.target]="c.linkExt ? '_blank' : null"
                  [attr.rel]="c.linkExt ? 'noopener noreferrer' : null"
                  (click)="onCellClick($event, c, rowIndex, colIndex)"
                >
                  @if (c.label != null && c.label !== '') {
                    <js-markdown [parse]="shouldParseLabel()" [val]="'' + c.label" />
                  }
                  @if (c.icon) {
                    <js-icon [name]="c.icon" [color]="c.iconColor || ''" />
                  }
                  @if (c.auxText) {
                    <span class="js-table__aux">{{ c.auxText }}</span>
                  }
                </a>
              }
              @default {
                <span [class]="cellClasses(c)" [attr.title]="c.tip || null">
                  @if (c.label != null && c.label !== '') {
                    <js-markdown [parse]="shouldParseLabel()" [val]="'' + c.label" />
                  }
                  @if (c.icon) {
                    <js-icon [name]="c.icon" [color]="c.iconColor || ''" />
                  }
                  @if (c.auxText) {
                    <span class="js-table__aux">{{ c.auxText }}</span>
                  }
                </span>
              }
            }
          }
        </ng-template>

        <ng-template #bodyCellInner let-c let-rowIndex="rowIndex" let-colIndex="colIndex">
          @if (c.component; as comp) {
            <div [class]="cellClasses(c)">
              <ng-container *ngComponentOutlet="comp; inputs: c.props || {}" />
            </div>
          } @else if (slotMap()['cell']; as cellTpl) {
            <ng-container
              [ngTemplateOutlet]="cellTpl"
              [ngTemplateOutletContext]="{ cell: c, rowIndex: rowIndex, colIndex: colIndex }"
            />
          } @else {
            @switch (cellTag(c)) {
              @case ('button') {
                <button
                  type="button"
                  [class]="cellClasses(c)"
                  [attr.title]="c.tip || null"
                  (click)="onCellClick($event, c, rowIndex, colIndex)"
                >
                  @if (c.icon) {
                    <span class="js-table__icon" [class.js-table__icon--bg]="!!c.iconBG">
                      <js-icon [name]="c.icon" [color]="c.iconColor || ''" />
                    </span>
                  }
                  @if (c.label != null && c.label !== '') {
                    <js-markdown [parse]="shouldParseLabel()" [val]="'' + c.label" />
                  }
                  @if (c.auxText) {
                    <span class="js-table__aux">{{ c.auxText }}</span>
                  }
                </button>
              }
              @case ('a') {
                <a
                  [class]="cellClasses(c)"
                  [attr.title]="c.tip || null"
                  [attr.href]="cellHref(c) ?? null"
                  [attr.target]="c.linkExt ? '_blank' : null"
                  [attr.rel]="c.linkExt ? 'noopener noreferrer' : null"
                  (click)="onCellClick($event, c, rowIndex, colIndex)"
                >
                  @if (c.icon) {
                    <span class="js-table__icon" [class.js-table__icon--bg]="!!c.iconBG">
                      <js-icon [name]="c.icon" [color]="c.iconColor || ''" />
                    </span>
                  }
                  @if (c.label != null && c.label !== '') {
                    <js-markdown [parse]="shouldParseLabel()" [val]="'' + c.label" />
                  }
                  @if (c.auxText) {
                    <span class="js-table__aux">{{ c.auxText }}</span>
                  }
                </a>
              }
              @default {
                <span [class]="cellClasses(c)" [attr.title]="c.tip || null">
                  @if (c.icon) {
                    <span class="js-table__icon" [class.js-table__icon--bg]="!!c.iconBG">
                      <js-icon [name]="c.icon" [color]="c.iconColor || ''" />
                    </span>
                  }
                  @if (c.label != null && c.label !== '') {
                    <js-markdown [parse]="shouldParseLabel()" [val]="'' + c.label" />
                  }
                  @if (c.auxText) {
                    <span class="js-table__aux">{{ c.auxText }}</span>
                  }
                </span>
              }
            }
          }
        </ng-template>

        @if (headerRows().length) {
          <thead>
            @for (row of headerRows(); track $index; let i = $index) {
              <tr>
                @for (cell of row; track $index; let j = $index) {
                  @let c = norm(cell);
                  <th
                    [attr.scope]="c.span && c.span > 1 ? 'colgroup' : 'col'"
                    [style.width]="colWidths()[j] || null"
                    [class.js-table__sticky-left]="leftColSticky() && j === 0"
                    [class.js-table__sticky-right]="rightColSticky() && j === row.length - 1"
                    [attr.colspan]="c.span || null"
                    [attr.rowspan]="c.rowspan || null"
                  >
                    <ng-container
                      [ngTemplateOutlet]="headerCellInner"
                      [ngTemplateOutletContext]="{ $implicit: c, rowIndex: i, colIndex: j }"
                    />
                  </th>
                }
              </tr>
            }
          </thead>
        }

        <tbody>
          @for (row of bodyRows(); track $index; let i = $index) {
            <tr [class.js-table__row--active]="rowActive(row)">
              @for (cell of row; track $index; let j = $index) {
                @let c = norm(cell);
                @if (j < headerColCount()) {
                  <th
                    [attr.scope]="c.rowspan && c.rowspan > 1 ? 'rowgroup' : 'row'"
                    [class.js-table__sticky-left]="leftColSticky() && j === 0"
                    [class.js-table__sticky-right]="rightColSticky() && j === row.length - 1"
                    [attr.colspan]="c.span || null"
                    [attr.rowspan]="c.rowspan || null"
                  >
                    <ng-container
                      [ngTemplateOutlet]="bodyCellInner"
                      [ngTemplateOutletContext]="{ $implicit: c, rowIndex: i, colIndex: j }"
                    />
                  </th>
                } @else {
                  <td
                    [class.js-table__sticky-left]="leftColSticky() && j === 0"
                    [class.js-table__sticky-right]="rightColSticky() && j === row.length - 1"
                    [attr.colspan]="c.span || null"
                    [attr.rowspan]="c.rowspan || null"
                  >
                    <ng-container
                      [ngTemplateOutlet]="bodyCellInner"
                      [ngTemplateOutletContext]="{ $implicit: c, rowIndex: i, colIndex: j }"
                    />
                  </td>
                }
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }

    .js-table {
      width: 100%;
      max-width: 100%;
      box-sizing: border-box;
      border: 1px solid var(--js-color-border);
      border-radius: var(--js-radius-md);
      background-color: var(--js-color-surface);
      color: var(--js-color-text);
      font-family: var(--js-font-family);
    }

    .js-table:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: var(--js-focus-offset);
    }

    .js-table--scroll {
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }

    .js-table__el {
      width: 100%;
      border-collapse: collapse;
      border-spacing: 0;
      text-align: left;
    }

    .js-table__caption {
      padding: var(--js-space-3) var(--js-space-4);
      font-size: var(--js-font-size-sm);
      font-weight: 700;
      text-align: left;
      color: var(--js-color-text-muted);
      border-bottom: 1px solid var(--js-color-divider);
    }

    .js-table__el th,
    .js-table__el td {
      position: relative;
      padding: 0;
      vertical-align: top;
    }

    .js-table__el thead th {
      font-size: var(--js-font-size-xs);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--js-color-text-muted);
      background-color: var(--js-color-surface-alt);
      border-bottom: 2px solid var(--js-color-border);
      white-space: nowrap;
    }

    .js-table--wrap-headers .js-table__el thead th {
      white-space: normal;
    }

    .js-table__el tbody th {
      font-weight: 600;
    }

    .js-table--h-lines .js-table__el tbody th,
    .js-table--h-lines .js-table__el tbody td {
      border-bottom: 1px solid var(--js-color-divider);
    }

    .js-table--h-lines .js-table__el tbody tr:last-child th,
    .js-table--h-lines .js-table__el tbody tr:last-child td {
      border-bottom: 0;
    }

    .js-table--v-lines .js-table__el th,
    .js-table--v-lines .js-table__el td {
      border-right: 1px solid var(--js-color-divider);
    }

    .js-table--v-lines .js-table__el th:last-child,
    .js-table--v-lines .js-table__el td:last-child {
      border-right: 0;
    }

    .js-table--striped .js-table__el tbody tr:nth-of-type(odd) {
      background-color: var(--js-color-surface-alt);
    }

    .js-table--hover .js-table__el tbody tr:hover,
    .js-table__row--active {
      background-color: var(--js-color-surface-hover);
    }

    /* Sticky columns */
    .js-table__sticky-left,
    .js-table__sticky-right {
      position: sticky;
      z-index: 1;
      background-color: var(--js-color-surface);
    }

    .js-table__sticky-left {
      left: 0;
      box-shadow: 2px 0 4px -2px rgba(0, 0, 0, 0.12);
    }

    .js-table__sticky-right {
      right: 0;
      box-shadow: -2px 0 4px -2px rgba(0, 0, 0, 0.12);
    }

    @media (max-width: 480px) {
      .js-table__sticky-left,
      .js-table__sticky-right {
        position: static;
        box-shadow: none;
      }
    }

    /* Cells */
    .js-table__cell {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
      width: 100%;
      box-sizing: border-box;
      padding: 0.65rem 0.85rem;
      font-size: var(--js-font-size-sm);
      line-height: 1.4;
    }

    .js-table--padding-sm .js-table__cell {
      padding: 0.35rem 0.55rem;
    }

    .js-table--padding-lg .js-table__cell {
      padding: 0.9rem 1.15rem;
    }

    .js-table__cell--wrap {
      white-space: normal;
    }

    .js-table__cell--size-sm {
      font-size: var(--js-font-size-xs);
    }

    .js-table__cell--size-lg {
      font-size: var(--js-font-size-md);
    }

    .js-table__cell--align-c,
    .js-table__cell--align-cc {
      justify-content: center;
      text-align: center;
    }

    .js-table__cell--align-r,
    .js-table__cell--align-rc,
    .js-table__cell--align-rb {
      justify-content: flex-end;
      text-align: right;
    }

    .js-table__cell--interactive {
      min-height: var(--js-touch-min);
      border: 0;
      background: transparent;
      font-family: inherit;
      color: var(--js-color-primary);
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      transition: background-color var(--js-transition-fast),
        color var(--js-transition-fast);
    }

    .js-table__cell--interactive:hover {
      background-color: var(--js-color-primary-soft);
      color: var(--js-color-primary-hover);
    }

    .js-table__cell--interactive:focus-visible {
      outline: var(--js-focus-ring);
      outline-offset: -2px;
    }

    .js-table__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .js-table__icon--bg {
      width: 1.5rem;
      height: 1.5rem;
      border-radius: var(--js-radius-pill);
      background-color: var(--js-color-surface-dark);
      color: var(--js-color-text-inverse);
      font-size: 0.75rem;
    }

    .js-table__aux {
      margin-inline-start: auto;
      font-size: var(--js-font-size-xs);
      color: var(--js-color-text-muted);
    }

    /* Cell themes (WCAG AA contrast) */
    .js-table__cell--theme-muted {
      color: var(--js-color-text-muted);
    }

    .js-table__cell--theme-grey,
    .js-table__cell--theme-gray {
      background-color: var(--js-color-disabled-bg);
      color: var(--js-color-text);
    }

    .js-table__cell--theme-blue {
      background-color: var(--js-color-primary-soft);
      color: var(--js-color-primary-hover);
    }

    .js-table__cell--theme-green {
      background-color: var(--js-color-success);
      color: var(--js-color-text-inverse);
    }

    .js-table__cell--theme-yellow {
      background-color: var(--js-color-warning);
      color: var(--js-color-warning-text);
    }

    .js-table__cell--theme-red {
      background-color: var(--js-color-danger);
      color: var(--js-color-text-inverse);
    }

    /* Dark theme */
    .js-table--dark {
      background-color: var(--js-color-surface-dark);
      border-color: var(--js-color-divider-dark);
      color: var(--js-color-text-inverse);
    }

    .js-table--dark .js-table__caption {
      color: var(--js-color-text-inverse-muted);
      border-bottom-color: var(--js-color-divider-dark);
    }

    .js-table--dark .js-table__el thead th {
      background-color: var(--js-color-surface-dark-alt);
      color: var(--js-color-text-inverse-muted);
      border-bottom-color: var(--js-color-divider-dark);
    }

    .js-table--dark .js-table__sticky-left,
    .js-table--dark .js-table__sticky-right {
      background-color: var(--js-color-surface-dark);
    }

    .js-table--dark.js-table--striped .js-table__el tbody tr:nth-of-type(odd) {
      background-color: rgba(255, 255, 255, 0.04);
    }

    .js-table--dark.js-table--hover .js-table__el tbody tr:hover {
      background-color: var(--js-color-surface-dark-hover);
    }

    .js-table--dark.js-table--h-lines .js-table__el tbody th,
    .js-table--dark.js-table--h-lines .js-table__el tbody td,
    .js-table--dark.js-table--v-lines .js-table__el th,
    .js-table--dark.js-table--v-lines .js-table__el td {
      border-color: var(--js-color-divider-dark);
    }

    .js-table--dark .js-table__cell--interactive {
      color: var(--js-color-primary-soft);
    }

    .js-table--dark .js-table__cell--interactive:hover {
      background-color: var(--js-color-surface-dark-hover);
      color: var(--js-color-text-inverse);
    }
  `,
})
export class JsTable {
  readonly caption = input<string>("");
  readonly ariaLabel = input<string>("Data table");
  readonly rows = input<JsTableRow[]>([]);
  readonly parseMarkdown = input<JsParseMarkdown>("");
  readonly padding = input<JsCompactSize>("md");
  readonly headerRowCount = input<number>(1);
  readonly headerColCount = input<number>(0);
  readonly colWidths = input<string[]>([]);
  readonly leftColSticky = input<boolean>(false);
  readonly rightColSticky = input<boolean>(false);
  readonly scroll = input<boolean>(true);
  readonly striped = input<boolean>(false);
  readonly hover = input<boolean>(false);
  readonly hLines = input<boolean>(true);
  readonly vLines = input<boolean>(false);
  readonly dark = input<boolean>(false);
  readonly wrapHeaders = input<boolean>(false);

  readonly cellClick = output<JsTableCellClickEvent>();

  private readonly router = inject(Router, { optional: true });
  private readonly slots = contentChildren(JsSlotDirective);

  protected readonly slotMap = computed(() => buildSlotMap(this.slots()));
  protected readonly headerRows = computed(() =>
    this.rows().slice(0, this.headerRowCount())
  );
  protected readonly bodyRows = computed(() =>
    this.rows().slice(this.headerRowCount())
  );

  protected readonly shouldParseLabel = computed(() => {
    const pm = this.parseMarkdown();
    if (typeof pm === "boolean") return pm;
    const str = String(pm || "");
    return str === "*" || str.includes("label");
  });

  protected norm(cell: JsTableCell): JsTableCellObject {
    if (cell !== null && typeof cell === "object") {
      return cell;
    }
    return { label: cell ?? "" };
  }

  protected rowActive(row: JsTableRow): boolean {
    return Boolean(
      Array.isArray(row) &&
        row.some((c) => c && typeof c === "object" && c.rowActive)
    );
  }

  protected cellTag(cell: JsTableCellObject): "button" | "a" | "span" {
    if (cell.button || cell.onClick) return "button";
    if (cell.linkExt || cell.link || cell.route) return "a";
    return "span";
  }

  protected cellHref(cell: JsTableCellObject): string | undefined {
    if (cell.linkExt) return cell.linkExt;
    if (cell.link) return cell.link;
    if (cell.route) return resolveRouterHref(this.router, cell.route);
    return undefined;
  }

  protected cellClasses(cell: JsTableCellObject): string {
    const classes = [
      "js-table__cell",
      `js-table__cell--size-${cell.size || "md"}`,
      `js-table__cell--align-${cell.align || "l"}`,
    ];
    if (cell.theme) classes.push(`js-table__cell--theme-${cell.theme}`);
    if (cell.wrap) classes.push("js-table__cell--wrap");
    if (
      cell.button ||
      cell.onClick ||
      cell.route ||
      cell.link ||
      cell.linkExt
    ) {
      classes.push("js-table__cell--interactive");
    }
    return classes.join(" ");
  }

  protected onCellClick(
    event: MouseEvent,
    cell: JsTableCellObject,
    rowIndex: number,
    colIndex: number
  ): void {
    if (cell.route && !cell.linkExt && !cell.button && !cell.onClick) {
      navigateWithRouter(this.router, cell.route, event);
    }
    if (typeof cell.onClick === "function") {
      cell.onClick(event, cell, rowIndex, colIndex);
    }
    if (cell.button || cell.onClick) {
      this.cellClick.emit({ event, cell, rowIndex, colIndex });
    }
  }
}
