import { Component } from "@angular/core";
import { JsNavItem, JsNavItemTags } from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-nav-item-tags",
  standalone: true,
  imports: [JsNavItem, JsNavItemTags],
  template: `
    <div class="pg-stack">
      <div class="pg-card">
        <h3>Standalone <code>JsNavItemTags</code> (Array Tags vs Color-Coded Markdown Tags)</h3>
        <div class="pg-stack">
          <div class="pg-row">
            <span>Array <code>tags</code>:</span>
            <js-nav-item-tags [item]="{ tags: ['Angular 21', 'Signals', 'WCAG 2.1 AA'] }" />
          </div>
          <div class="pg-row">
            <span>Markdown <code>tags</code>:</span>
            <js-nav-item-tags [item]="{ tags: '[Default] bl[Info] gn[Stable] yw[Review] or[Beta] rd[Breaking] pu[Pro] dk[Dark]' }" />
          </div>
        </div>
      </div>

      <div class="pg-card">
        <h3>Overlay Tag Positioning Inside <code>JsNavItem</code></h3>
        <div class="pg-row pg-row--spacious">
          <js-nav-item
            theme="light"
            [item]="{
              label: 'Array Overlay',
              subLabel: 'Positioned at top-start',
              tags: ['New', 'v0.1'],
              button: 'button'
            }"
          />
          <js-nav-item
            theme="lightblue"
            [item]="{
              label: 'Markdown Overlay',
              subLabel: 'Color-coded pills',
              tags: 'gn[Stable] bl[Accessible]',
              button: 'button'
            }"
          />
        </div>
      </div>
    </div>
  `,
})
export class DemoJsNavItemTags {}
