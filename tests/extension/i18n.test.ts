import { describe, expect, it } from "vitest";

import { getEffectiveLocale, t } from "../../src/extension/runtime/i18n";

describe("i18n", () => {
  it("uses browser locale when language is set to system", () => {
    expect(getEffectiveLocale("system", "zh-CN")).toBe("zh-CN");
    expect(getEffectiveLocale("system", "zh-TW")).toBe("zh-TW");
    expect(getEffectiveLocale("system", "zh-HK")).toBe("zh-TW");
    expect(getEffectiveLocale("system", "ja-JP")).toBe("ja");
    expect(getEffectiveLocale("system", "ko-KR")).toBe("ko");
    expect(getEffectiveLocale("system", "th-TH")).toBe("th");
    expect(getEffectiveLocale("system", "it-IT")).toBe("it");
    expect(getEffectiveLocale("system", "en-US")).toBe("en");
  });

  it("preserves explicit language choices", () => {
    expect(getEffectiveLocale("zh-CN", "en-US")).toBe("zh-CN");
    expect(getEffectiveLocale("zh-TW", "en-US")).toBe("zh-TW");
    expect(getEffectiveLocale("en", "zh-CN")).toBe("en");
    expect(getEffectiveLocale("ja", "en-US")).toBe("ja");
    expect(getEffectiveLocale("ko", "en-US")).toBe("ko");
    expect(getEffectiveLocale("th", "en-US")).toBe("th");
    expect(getEffectiveLocale("it", "en-US")).toBe("it");
  });

  it("returns translated copy for all supported locales", () => {
    expect(t("en", "panel.activate")).toBe("Start selecting on page");
    expect(t("zh-CN", "panel.activate")).toBe("开始在页面上选择");
    expect(t("zh-TW", "panel.activate")).toBe("開始在頁面上選擇");
    expect(t("ja", "panel.activate")).toBe("ページ上で選択を開始");
    expect(t("ko", "panel.activate")).toBe("페이지에서 선택 시작");
    expect(t("th", "panel.activate")).toBe("เริ่มเลือกบนหน้าเว็บ");
    expect(t("it", "panel.activate")).toBe("Inizia a selezionare nella pagina");
  });

  it("interpolates variables", () => {
    expect(t("en", "panel.request", { count: 3 })).toBe("#3");
  });
});
