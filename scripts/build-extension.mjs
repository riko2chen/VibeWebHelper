import { mkdirSync, rmSync, writeFileSync, copyFileSync } from "node:fs";
import { join } from "node:path";

import esbuild from "esbuild";

const root = process.cwd();
const outdir = join(root, "dist", "extension");

rmSync(outdir, { recursive: true, force: true });
mkdirSync(outdir, { recursive: true });

await esbuild.build({
  entryPoints: {
    content: "src/extension/content/index.ts",
    background: "src/extension/background/service-worker.ts",
    options: "src/extension/options/main.ts",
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

copyFileSync("src/extension/options/options.css", join(outdir, "options.css"));
copyFileSync("src/extension/sidepanel/panel.css", join(outdir, "panel.css"));

writeFileSync(
  join(outdir, "options.html"),
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Vibe Web Helper</title>
    <link rel="stylesheet" href="./options.css" />
  </head>
  <body>
    <div id="app"></div>
    <script src="./options.js"></script>
  </body>
</html>`
);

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
  JSON.stringify(
    {
      manifest_version: 3,
      name: "Vibe Web Helper",
      version: "0.1.0",
      description: "Shift-click page elements, collect edit requests, and generate local AI prompts.",
      permissions: ["storage", "sidePanel", "tabs", "clipboardWrite", "scripting"],
      host_permissions: [
        "http://127.0.0.1/*",
        "https://127.0.0.1/*",
        "http://localhost/*",
        "https://localhost/*"
      ],
      optional_host_permissions: ["http://*/*", "https://*/*"],
      action: {
        default_title: "Vibe Web Helper"
      },
      side_panel: {
        default_path: "sidepanel.html"
      },
      background: {
        service_worker: "background.js"
      },
      content_scripts: [
        {
          matches: [
            "http://127.0.0.1/*",
            "https://127.0.0.1/*",
            "http://localhost/*",
            "https://localhost/*"
          ],
          js: ["content.js"],
          run_at: "document_idle"
        }
      ],
      options_page: "options.html"
    },
    null,
    2
  )
);
