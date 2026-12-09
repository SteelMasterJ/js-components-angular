import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const stylesDir = resolve(process.cwd(), "projects/js-components-angular/src/styles");
const tokens = readFileSync(resolve(stylesDir, "tokens.css"), "utf8").trim();
const base = readFileSync(resolve(stylesDir, "base.css"), "utf8").trim();

const combined = `/* @steelmasterj/js-components-angular — Design Tokens & Base Styles */\n\n${tokens}\n\n${base}\n`;
writeFileSync(resolve(stylesDir, "style.css"), combined, "utf8");
console.log("Generated projects/js-components-angular/src/styles/style.css");
