import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const distDir = resolve(root, "dist/js-components-angular");

for (const filename of ["README.md", "LICENSE"]) {
  const src = resolve(root, filename);
  if (existsSync(src)) {
    copyFileSync(src, resolve(distDir, filename));
  }
}
console.log("Copied package metadata files to dist/js-components-angular");
