import { describe, expect, it } from "vitest";

import { getEffectiveLocale, t } from "../../src/extension/runtime/i18n";

describe("i18n", () => {
  it("uses browser locale when language is set to system", () => {
    expect(getEffectiveLocale("system", "zh-CN")).toBe("zh-CN");
    expect(getEffectiveLocale("system", "en-US")).toBe("en");
  });

  it("preserves explicit language choices", () => {
    expect(getEffectiveLocale("zh-CN", "en-US")).toBe("zh-CN");
    expect(getEffectiveLocale("en", "zh-CN")).toBe("en");
  });

  it("returns translated copy for both locales", () => {
    expect(t("en", "panel.activate")).toBe("Start selecting on page");
    expect(t("zh-CN", "panel.activate")).toBe("开始在页面上选择");
  });

  it("interpolates variables", () => {
    expect(t("en", "panel.request", { count: 3 })).toBe("#3");
  });
});
