import { Directive, TemplateRef, inject, input } from "@angular/core";

/**
 * Named & scoped slot directive for Angular templates.
 *
 * Usage:
 * ```html
 * <ng-template jsSlot="panel" let-item let-index="index">
 *   {{ item.label }}
 * </ng-template>
 * ```
 */
@Directive({
  selector: "ng-template[jsSlot]",
  standalone: true,
})
export class JsSlotDirective {
  readonly name = input.required<string>({ alias: "jsSlot" });
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/**
 * Builds a lookup map of slot names to their `TemplateRef`s from a
 * `contentChildren(JsSlotDirective)` signal result.
 */
export function buildSlotMap(
  slots: readonly JsSlotDirective[] | undefined,
  forwarded?: Readonly<Record<string, TemplateRef<unknown> | undefined>> | null
): Record<string, TemplateRef<unknown> | undefined> {
  const map: Record<string, TemplateRef<unknown> | undefined> = forwarded
    ? { ...forwarded }
    : {};
  if (slots) {
    for (const slot of slots) {
      const name = slot.name();
      if (name) {
        map[name] = slot.template;
      }
    }
  }
  return map;
}
