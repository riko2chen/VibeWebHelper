import { describe, expect, it } from "vitest";

import { formatDraftAsJson, formatDraftAsMarkdown, getDraftExportBaseName } from "../../src/extension/export/formatters";
import type { BrowserEditDraft } from "../../src/extension/runtime/types";

const draft: BrowserEditDraft = {
  pageKey: "https://example.com/settings/profile?tab=privacy",
  page: {
    url: "https://example.com/settings/profile?tab=privacy",
    title: "Profile Settings",
    detectedFramework: "Next.js"
  },
  items: [
    {
      itemId: "item_1",
      selectors: {
        css: ["button[type='submit']"],
        xpath: ["/html/body/main/button[1]"]
      },
      elementText: "Save changes",
      htmlSnippet: "<button type='submit'>Save changes</button>",
      contextText: "Profile form actions",
      rect: { x: 10, y: 20, width: 100, height: 32 },
      instruction: "Make this button feel like the clear primary action.",
      capturedAt: "2026-04-11T08:00:00.000Z"
    }
  ],
  updatedAt: "2026-04-11T08:00:00.000Z"
};

describe("export formatters", () => {
  it("formats a page draft as markdown", () => {
    const markdown = formatDraftAsMarkdown(draft);

    expect(markdown).toContain("# Changes to make on this page");
    expect(markdown).toContain("Page link: https://example.com/settings/profile?tab=privacy");
    expect(markdown).toContain("Make this button feel like the clear primary action.");
  });

  it("formats a page draft as pretty JSON", () => {
    const json = formatDraftAsJson(draft);

    expect(JSON.parse(json)).toEqual(draft);
    expect(json).toContain('"pageKey": "https://example.com/settings/profile?tab=privacy"');
  });

  it("creates a stable export base name from the page url", () => {
    expect(getDraftExportBaseName(draft)).toBe("profile-settings-example-com-settings-profile-tab-privacy");
  });
});
