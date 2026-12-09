import { Component, signal } from "@angular/core";
import {
  JsIcon,
  JsMarkdown,
  JsModal,
  JsNavItem,
  JsSlotDirective,
  type JsModalSize,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-modal",
  standalone: true,
  imports: [JsIcon, JsModal, JsNavItem, JsSlotDirective],
  template: `
    <div class="pg-stack">
      <div class="pg-card">
        <h3>Sizes (sm, md, lg, full), Locked Mode, Dynamic [component] &amp; Custom Slots</h3>
        <div class="pg-row">
          <js-nav-item
            size="sm"
            theme="light"
            [item]="{ label: 'Open Small Modal', button: 'button' }"
            (itemClick)="openModal('sm')"
          />
          <js-nav-item
            size="sm"
            theme="blue"
            [item]="{ label: 'Open Medium Modal (Header + Footer)', button: 'button' }"
            (itemClick)="openModal('md')"
          />
          <js-nav-item
            size="sm"
            theme="light"
            [item]="{ label: 'Open Large Modal', button: 'button' }"
            (itemClick)="openModal('lg')"
          />
          <js-nav-item
            size="sm"
            theme="light"
            [item]="{ label: 'Open Fullscreen Modal', button: 'button' }"
            (itemClick)="openModal('full')"
          />
          <js-nav-item
            size="sm"
            theme="orange"
            [item]="{ label: 'Open Locked Modal (No Backdrop/ESC)', button: 'button' }"
            (itemClick)="lockedModalOpen.set(true)"
          />
          <js-nav-item
            size="sm"
            theme="lightblue"
            [item]="{ label: 'Open Dynamic [component] Modal', button: 'button' }"
            (itemClick)="dynamicModalOpen.set(true)"
          />
          <js-nav-item
            size="sm"
            theme="purple"
            [item]="{ label: 'Open Custom header Slot Modal', button: 'button' }"
            (itemClick)="customHeaderModalOpen.set(true)"
          />
        </div>
      </div>

      <js-modal
        [(open)]="modalOpen"
        [size]="modalSize()"
        [title]="'Modal Example (' + modalSize().toUpperCase() + ')'"
      >
        <p>
          Try pressing <strong>Tab</strong> and <strong>Shift+Tab</strong> to
          verify focus stays trapped inside the modal, or press
          <strong>Escape</strong> (or click the backdrop) to close and restore
          focus to the trigger button.
        </p>
        <label class="pg-field">
          Sample focusable input
          <input type="text" placeholder="Type something..." />
        </label>
        <ng-template jsSlot="footer" let-close="close">
          <js-nav-item size="sm" theme="light" [item]="{ label: 'Cancel', button: 'button' }" (itemClick)="close()" />
          <js-nav-item size="sm" theme="blue" [item]="{ label: 'Confirm', button: 'button' }" (itemClick)="close()" />
        </ng-template>
      </js-modal>

      <js-modal
        [(open)]="lockedModalOpen"
        title="Action Required"
        size="sm"
        [closeOnBackdrop]="false"
        [closeOnEsc]="false"
        [hideClose]="true"
      >
        <p>
          Backdrop clicks and Escape are disabled here. You must explicitly
          choose an action below.
        </p>
        <ng-template jsSlot="footer" let-close="close">
          <js-nav-item size="sm" theme="blue" [item]="{ label: 'Acknowledge', button: 'button' }" (itemClick)="close()" />
        </ng-template>
      </js-modal>

      <js-modal
        [(open)]="dynamicModalOpen"
        title="Dynamic [component] Rendering"
        [component]="dynamicModalContent"
        [componentProps]="dynamicProps"
      >
        <ng-template jsSlot="footer" let-close="close">
          <js-nav-item size="sm" theme="light" [item]="{ label: 'Done', button: 'button' }" (itemClick)="close()" />
        </ng-template>
      </js-modal>

      <js-modal [(open)]="customHeaderModalOpen" size="md" ariaLabel="Custom header modal">
        <ng-template jsSlot="header" let-titleId="titleId">
          <div class="pg-row">
            <js-icon name="check-circle" color="#1e7e34" />
            <h2 [id]="titleId" style="margin: 0; font-size: 1.1rem;">Custom Header Slot</h2>
          </div>
        </ng-template>
        <p>
          Use the <code>jsSlot="header"</code> scoped template (receiving <code>titleId</code> and
          <code>close</code>) to compose custom badges, icons, or subheadings.
        </p>
        <ng-template jsSlot="footer" let-close="close">
          <js-nav-item size="sm" theme="blue" [item]="{ label: 'Close', button: 'button' }" (itemClick)="close()" />
        </ng-template>
      </js-modal>
    </div>
  `,
})
export class DemoJsModal {
  readonly modalOpen = signal(false);
  readonly modalSize = signal<JsModalSize>("md");
  readonly lockedModalOpen = signal(false);
  readonly dynamicModalOpen = signal(false);
  readonly customHeaderModalOpen = signal(false);
  readonly dynamicModalContent = JsMarkdown;
  readonly dynamicProps = {
    val: "Rendered dynamically via **[component]** + **[componentProps]** gn[Works!]",
    parse: true,
  };

  openModal(size: JsModalSize): void {
    this.modalSize.set(size);
    this.modalOpen.set(true);
  }
}
