import { describe, expect, it } from "vitest";

import { buildBrowserEditPrompt } from "../../src/extension/export/formatters";
import type { BrowserEditDraft } from "../../src/extension/runtime/types";

const draft: BrowserEditDraft = {
  pageKey: "http://localhost:5173/settings",
  page: {
    url: "http://localhost:5173/settings",
    title: "Settings",
    detectedFramework: "Vite"
  },
  items: [
    {
      itemId: "item_1",
      selectors: {
        css: ["button[type='submit']"],
        xpath: ["/html/body/button[1]"]
      },
      elementText: "Save",
      htmlSnippet: "<button type='submit'>Save</button>",
      contextText: "Save your settings",
      rect: { x: 10, y: 20, width: 80, height: 32 },
      instruction: "Make this button feel like the primary action.",
      capturedAt: "2026-04-10T00:00:00.000Z"
    }
  ],
  updatedAt: "2026-04-10T00:00:00.000Z"
};

describe("buildBrowserEditPrompt", () => {
  it("renders a browser-only prompt for all page edits", () => {
    const prompt = buildBrowserEditPrompt(draft);

    expect(prompt).toContain("# Changes to make on this page");
    expect(prompt).toContain("http://localhost:5173/settings");
    expect(prompt).toContain("Make this button feel like the primary action.");
    expect(prompt).toContain("update that shared part when it makes sense");
  });

  it("can render a prompt for only one captured item", () => {
    const prompt = buildBrowserEditPrompt(draft, {
      itemIds: ["item_1"]
    });

    expect(prompt).toContain("### 1. button · Save");
  });
});
