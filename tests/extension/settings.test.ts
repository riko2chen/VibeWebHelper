import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS, mergeSettings } from "../../src/extension/runtime/messages";

describe("mergeSettings", () => {
  it("defaults the extension to disabled", () => {
    expect(DEFAULT_SETTINGS.enabled).toBe(false);
  });

  it("preserves explicit enabled state", () => {
    expect(mergeSettings({ enabled: true }).enabled).toBe(true);
  });
});
