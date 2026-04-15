import { mkdirSync, rmSync, writeFileSync, copyFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

import esbuild from "esbuild";
import { createManifest, iconSizes } from "./extension-build-config.mjs";

const root = process.cwd();
const outdir = join(root, "dist", "extension");
const packageJson = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const version = packageJson.version;

rmSync(outdir, { recursive: true, force: true });
mkdirSync(outdir, { recursive: true });

await esbuild.build({
  entryPoints: {
    content: "src/extension/content/index.ts",
    background: "src/extension/background/service-worker.ts",
    sidepanel: "src/extension/sidepanel/main.ts"
  },
  outdir,
  bundle: true,
  minify: false,
  sourcemap: true,
  format: "iife",
  target: "chrome120",
  platform: "browser"
});

copyFileSync("src/extension/sidepanel/panel.css", join(outdir, "panel.css"));
mkdirSync(join(outdir, "icons"), { recursive: true });

for (const size of iconSizes) {
  copyFileSync(`public/icons/icon-${size}.png`, join(outdir, "icons", `icon-${size}.png`));
}

writeFileSync(
  join(outdir, "sidepanel.html"),
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Vibe Web Helper</title>
    <link rel="stylesheet" href="./panel.css" />
  </head>
  <body>
    <div id="app"></div>
    <script src="./sidepanel.js"></script>
  </body>
</html>`
);

writeFileSync(
  join(outdir, "manifest.json"),
  JSON.stringify(createManifest(version), null, 2)
);
