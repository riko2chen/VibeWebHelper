import { describe, expect, it } from "vitest";

import { renderInactiveMarkup, renderWorkspaceMarkup, renderAccessMarkup } from "../../src/extension/sidepanel/view";
import type { BrowserEditDraft } from "../../src/extension/runtime/types";

const settings = { language: "system" as const };

const draft: BrowserEditDraft = {
  pageKey: "https://example.com/settings",
  page: {
    url: "https://example.com/settings",
    title: "Settings",
    detectedFramework: "Next.js"
  },
  items: [
    {
      itemId: "item_1",
      selectors: { css: [".save-button"], xpath: ["//button[1]"] },
      elementText: "Save changes",
      htmlSnippet: "<button class='save-button'>Save changes</button>",
      contextText: "Profile actions",
      rect: { x: 10, y: 10, width: 120, height: 40 },
      instruction: "Make this feel more important.",
      capturedAt: "2026-04-12T00:00:00.000Z"
    }
  ],
  updatedAt: "2026-04-12T00:00:00.000Z"
};

describe("renderInactiveMarkup", () => {
  it("renders CTA and seven-language selector in the top bar", () => {
    const html = renderInactiveMarkup("en", settings, "http://localhost:3000/page");

    expect(html).toContain('class="inactive"');
    expect(html).toContain('class="topbar"');
    expect(html).toContain('<span class="topbar__page">localhost:3000</span>');
    expect(html).toContain('id="activateToggle"');
    expect(html).toContain("Start selecting on page");
    expect(html).toContain('id="langSelect"');
    expect(html).not.toContain('class="inactive__footer"');
    expect(html).toContain('option value="system"');
    expect(html).toContain('option value="zh-CN"');
    expect(html).toContain('option value="zh-TW"');
    expect(html).toContain('option value="en"');
    expect(html).toContain('option value="ja"');
    expect(html).toContain('option value="ko"');
    expect(html).toContain('option value="th"');
    expect(html).toContain('option value="it"');
  });
});

describe("renderWorkspaceMarkup", () => {
  it("renders topbar, items, toolbar, language selector, and centered footer toggle", () => {
    const html = renderWorkspaceMarkup(draft, "en", settings);

    expect(html).toContain('class="topbar"');
    expect(html).toContain('<span class="topbar__page">example.com</span>');
    expect(html).not.toContain('class="capture-pill capture-pill--on"');
    expect(html).toContain('id="activateToggle"');
    expect(html).toContain('class="workspace-toggle workspace-toggle--on"');
    expect(html).toContain("Pause");
    expect(html).toContain('id="copyAll"');
    expect(html).toContain('id="clearPage"');
    expect(html).toContain('id="langSelect"');
    expect(html).toContain("Save changes");
  });

  it("renders empty list when draft is null", () => {
    const html = renderWorkspaceMarkup(null, "en", settings);

    expect(html).toContain('class="item-list__empty"');
    expect(html).not.toContain('id="copyAll"');
  });
});

describe("renderAccessMarkup", () => {
  it("renders access request with CTA", () => {
    const html = renderAccessMarkup("https://example.com", "en");

    expect(html).toContain('id="enableSite"');
    expect(html).toContain("Allow this site");
  });
});
