import { Injectable, signal } from "@angular/core";
import type { JsToastPosition } from "@steelmasterj/js-components-angular";

@Injectable({ providedIn: "root" })
export class ToastConfigService {
  readonly position = signal<JsToastPosition>("bottom-center");
}
