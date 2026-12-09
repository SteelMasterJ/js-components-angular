import { Component, signal } from "@angular/core";
import { JsInput, JsMarkdown } from "@steelmasterj/js-components-angular";

@Component({
  selector: "pg-demo-js-markdown",
  standalone: true,
  imports: [JsInput, JsMarkdown],
  template: `
    <div class="pg-stack">
      <div class="pg-card">
        <h3>Plain Text Mode (parse=false)</h3>
        <js-markdown val="This *remains* plain _text_ with [unparsed] tags." />
      </div>

      <div class="pg-card">
        <h3>Parsed Rich Text, Safe Links &amp; Tooltip Title (parse=true, showTitle=true)</h3>
        <js-markdown
          [parse]="true"
          [showTitle]="true"
          val="**Bold**, *also bold*, _semantic em_, [Accessible Link](https://angular.dev), and bare URL https://developer.mozilla.org"
        />
      </div>

      <div class="pg-card">
        <h3>All 12 WCAG-Checked Tag Colors</h3>
        <js-markdown
          [parse]="true"
          val="[default] bl[blue] db[dark-blue] lb[light-blue] lt[light] wh[white] dk[dark] yw[yellow] or[orange] pu[purple] gn[green] rd[red]"
        />
      </div>

      <div class="pg-card">
        <h3>Selective Parse Tokens (parse="bold|tags" vs array)</h3>
        <div class="pg-stack">
          <div>
            <strong>Array <code>['tags']</code> (only tags parsed):</strong>
            <js-markdown
              [parse]="['tags']"
              val="*Not bold* _not italic_ gn[Parsed Tag] bl[Info]"
            />
          </div>
          <div>
            <strong>XSS &amp; Unsafe URL Sanitization:</strong>
            <js-markdown
              [parse]="true"
              [val]="xssSample"
            />
          </div>
        </div>
      </div>

      <div class="pg-card">
        <h3>Live Markdown Preview</h3>
        <div class="pg-stack">
          <js-input
            [(value)]="liveInput"
            type="textarea"
            label="Edit Inline Markdown"
            [rows]="2"
            size="sm"
          />
          <div class="pg-chip" style="border-radius: var(--js-radius-md); padding: 0.6rem 0.85rem;">
            <js-markdown [parse]="true" [val]="liveInputText()" />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DemoJsMarkdown {
  readonly xssSample =
    '<script>alert("xss")</script> [Blocked JS Link](javascript:alert(1)) & *safe bold*';

  readonly liveInput = signal<string | number>(
    "Try **bold**, _italic_, [Angular Docs](https://angular.dev), and colored tags like gn[Ready] bl[v21] or[Beta]."
  );

  liveInputText(): string {
    return String(this.liveInput() ?? "");
  }
}
