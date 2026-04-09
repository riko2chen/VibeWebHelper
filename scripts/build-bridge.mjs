import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

import esbuild from "esbuild";

const root = process.cwd();
const outdir = join(root, "dist", "bridge");

rmSync(outdir, { recursive: true, force: true });
mkdirSync(outdir, { recursive: true });

await esbuild.build({
  entryPoints: ["src/bridge/index.ts"],
  outfile: join(outdir, "index.js"),
  bundle: true,
  minify: false,
  sourcemap: true,
  format: "esm",
  target: "node20",
  platform: "node"
});
