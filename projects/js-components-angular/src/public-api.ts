import { JsIcon } from "./lib/components/icon/icon.component";
import { JsMarkdown } from "./lib/components/markdown/markdown.component";
import { JsModal } from "./lib/components/modal/modal.component";
import { JsTabs } from "./lib/components/tabs/tabs.component";
import { JsNavItem } from "./lib/components/nav-item/nav-item.component";
import { JsNavItemActions } from "./lib/components/nav-item/nav-item-actions.component";
import { JsNavItemIcon } from "./lib/components/nav-item/nav-item-icon.component";
import { JsNavItemLabels } from "./lib/components/nav-item/nav-item-labels.component";
import { JsNavItemNotify } from "./lib/components/nav-item/nav-item-notify.component";
import { JsNavItemTags } from "./lib/components/nav-item/nav-item-tags.component";
import { JsPanelNavItem } from "./lib/components/panel-nav-item/panel-nav-item.component";
import { JsBtnSplit } from "./lib/components/btn-split/btn-split.component";
import { JsNavList } from "./lib/components/nav-list/nav-list.component";
import { JsDrop } from "./lib/components/drop/drop.component";
import { JsPanel } from "./lib/components/panel/panel.component";
import { JsAccordion } from "./lib/components/accordion/accordion.component";
import { JsPanelNav } from "./lib/components/panel-nav/panel-nav.component";
import { JsTitleBar } from "./lib/components/title-bar/title-bar.component";
import { JsTable } from "./lib/components/table/table.component";
import { JsInput } from "./lib/components/input/input.component";
import { JsInputCheckbox } from "./lib/components/input-checkbox/input-checkbox.component";
import { JsInputRadio } from "./lib/components/input-radio/input-radio.component";
import { JsForm } from "./lib/components/form/form.component";
import { JsAlert } from "./lib/components/alert/alert.component";
import { JsToast } from "./lib/components/toast/toast.component";

export * from "./lib/types";
export type { JsAccordionValue } from "./lib/components/accordion/accordion.component";
export { JsSlotDirective } from "./lib/directives/js-slot.directive";
export { JsToastService } from "./lib/services/js-toast.service";
export { JS_PANEL_REFRESH_SCROLL } from "./lib/utils/panel-scroll.token";

/**
 * Convenience readonly tuple containing all 25 standalone components
 * for one-line import into standalone components or NgModules.
 */
export const JS_COMPONENTS = [
  JsIcon,
  JsMarkdown,
  JsModal,
  JsTabs,
  JsNavItem,
  JsNavItemActions,
  JsNavItemIcon,
  JsNavItemLabels,
  JsNavItemNotify,
  JsNavItemTags,
  JsPanelNavItem,
  JsBtnSplit,
  JsNavList,
  JsDrop,
  JsPanel,
  JsAccordion,
  JsPanelNav,
  JsTitleBar,
  JsTable,
  JsInput,
  JsInputCheckbox,
  JsInputRadio,
  JsForm,
  JsAlert,
  JsToast,
] as const;

export {
  JsIcon,
  JsIcon as JsIconComponent,
  JsMarkdown,
  JsMarkdown as JsMarkdownComponent,
  JsModal,
  JsModal as JsModalComponent,
  JsTabs,
  JsTabs as JsTabsComponent,
  JsNavItem,
  JsNavItem as JsNavItemComponent,
  JsNavItemActions,
  JsNavItemActions as JsNavItemActionsComponent,
  JsNavItemIcon,
  JsNavItemIcon as JsNavItemIconComponent,
  JsNavItemLabels,
  JsNavItemLabels as JsNavItemLabelsComponent,
  JsNavItemNotify,
  JsNavItemNotify as JsNavItemNotifyComponent,
  JsNavItemTags,
  JsNavItemTags as JsNavItemTagsComponent,
  JsPanelNavItem,
  JsPanelNavItem as JsPanelNavItemComponent,
  JsBtnSplit,
  JsBtnSplit as JsBtnSplitComponent,
  JsNavList,
  JsNavList as JsNavListComponent,
  JsDrop,
  JsDrop as JsDropComponent,
  JsPanel,
  JsPanel as JsPanelComponent,
  JsAccordion,
  JsAccordion as JsAccordionComponent,
  JsPanelNav,
  JsPanelNav as JsPanelNavComponent,
  JsTitleBar,
  JsTitleBar as JsTitleBarComponent,
  JsTable,
  JsTable as JsTableComponent,
  JsInput,
  JsInput as JsInputComponent,
  JsInputCheckbox,
  JsInputCheckbox as JsInputCheckboxComponent,
  JsInputRadio,
  JsInputRadio as JsInputRadioComponent,
  JsForm,
  JsForm as JsFormComponent,
  JsAlert,
  JsAlert as JsAlertComponent,
  JsToast,
  JsToast as JsToastComponent,
};
