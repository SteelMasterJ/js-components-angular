import { Component } from "@angular/core";
import {
  JsAlert,
  JsNavItem,
  JsSlotDirective,
  JsTitleBar,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-not-found-view",
  standalone: true,
  imports: [JsAlert, JsNavItem, JsSlotDirective, JsTitleBar],
  template: `
    <div class="site-container pg-not-found">
      <js-title-bar
        [headingLevel]="1"
        title="Component Not Found"
        subTitle="404"
        background="#ffffff"
        [crumbs]="[{ label: 'Playground', route: '/' }, { label: 'Not Found' }]"
      />

      <js-alert
        type="warning"
        title="Unknown Route"
        message="The requested component documentation page could not be found."
      >
        <ng-template jsSlot="actions">
          <js-nav-item
            size="sm"
            theme="blue"
            [item]="{ label: 'Back to Playground', icon: 'chevron-left', link: '/' }"
          />
        </ng-template>
      </js-alert>
    </div>
  `,
  styles: `
    .pg-not-found {
      display: flex;
      flex-direction: column;
      gap: var(--site-section-gap);
    }
  `,
})
export class NotFoundViewComponent {}
