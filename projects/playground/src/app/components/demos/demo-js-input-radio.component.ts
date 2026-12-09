import { Component, signal } from "@angular/core";
import {
  JsInputRadio,
  type JsRadioOption,
} from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-input-radio",
  standalone: true,
  imports: [JsInputRadio],
  template: `
    <div class="pg-grid-2">
      <div class="pg-card">
        <h3>Standard Radio Group (selected={{ demoRadio() }})</h3>
        <js-input-radio
          [(value)]="demoRadio"
          label="Preferred Density"
          [items]="densityItems"
          hint="Use Arrow keys to move between radio options."
        />
      </div>

      <div class="pg-card">
        <h3>Color Swatch Dots Mode (dots=true + .js-sr-only labels, selected={{ demoDotColor() }})</h3>
        <js-input-radio
          [(value)]="demoDotColor"
          label="Accent Color"
          [dots]="true"
          [items]="swatchItems"
        />
      </div>
    </div>
  `,
})
export class DemoJsInputRadio {
  readonly demoRadio = signal<string | number | boolean>("comfortable");
  readonly demoDotColor = signal<string | number | boolean>("#1d6f90");

  readonly densityItems: JsRadioOption[] = [
    { label: "Compact", value: "compact" },
    { label: "Comfortable", value: "comfortable" },
    { label: "Spacious", value: "spacious" },
  ];

  readonly swatchItems: JsRadioOption[] = [
    { label: "Ocean Blue", value: "#1d6f90", color: "#1d6f90" },
    { label: "Forest Green", value: "#1e7e34", color: "#1e7e34" },
    { label: "Burnt Orange", value: "#a64b00", color: "#a64b00" },
    { label: "Royal Purple", value: "#7b3896", color: "#7b3896" },
    { label: "Crimson Red", value: "#c5221f", color: "#c5221f" },
  ];
}
