import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS, mergeSettings } from "../../src/extension/runtime/messages";

describe("mergeSettings", () => {
  it("defaults language to system", () => {
    expect(DEFAULT_SETTINGS.language).toBe("system");
  });

  it("preserves explicit language", () => {
    expect(mergeSettings({ language: "zh-CN" }).language).toBe("zh-CN");
    expect(mergeSettings({ language: "zh-TW" }).language).toBe("zh-TW");
    expect(mergeSettings({ language: "ja" }).language).toBe("ja");
    expect(mergeSettings({ language: "ko" }).language).toBe("ko");
    expect(mergeSettings({ language: "th" }).language).toBe("th");
    expect(mergeSettings({ language: "it" }).language).toBe("it");
  });

  it("fills missing fields with defaults", () => {
    const settings = mergeSettings({});

    expect(settings.language).toBe("system");
  });
});
