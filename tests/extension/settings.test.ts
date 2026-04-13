import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS, mergeSettings } from "../../src/extension/runtime/messages";

describe("mergeSettings", () => {
  it("defaults language to system", () => {
    expect(DEFAULT_SETTINGS.language).toBe("system");
  });

  it("preserves explicit language", () => {
    expect(mergeSettings({ language: "zh-CN" }).language).toBe("zh-CN");
  });

  it("fills missing fields with defaults", () => {
    const settings = mergeSettings({});

    expect(settings.language).toBe("system");
  });
});
