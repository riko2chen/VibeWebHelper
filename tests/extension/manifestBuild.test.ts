import { describe, expect, it } from "vitest";

import { createManifest } from "../../scripts/extension-build-config.mjs";

describe("createManifest", () => {
  it("uses the provided package version in the extension manifest", () => {
    const manifest = createManifest("1.2.3");

    expect(manifest.version).toBe("1.2.3");
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.side_panel.default_path).toBe("sidepanel.html");
  });
});
