import { describe, expect, it } from "vitest";

import { addBrowserDraftItem, clearBrowserDraft, createBrowserDraftState } from "../../src/extension/runtime/browserDraftStore";
import type { PageContext, EditItem } from "../../src/shared/types";

const page: PageContext = {
  url: "http://localhost:5173/settings#ignored",
  title: "Settings",
  detectedFramework: "Vite"
};

const item: EditItem = {
  itemId: "item_1",
  selectors: {
    css: ["button"],
    xpath: ["/html/body/button[1]"]
  },
  elementText: "Save",
  htmlSnippet: "<button>Save</button>",
  contextText: "Save",
  rect: { x: 0, y: 0, width: 10, height: 10 },
  instruction: "Make it clearer.",
  capturedAt: "2026-04-10T00:00:00.000Z"
};

describe("browserDraftStore", () => {
  it("adds captured items by page key", () => {
    const state = addBrowserDraftItem(createBrowserDraftState(), page, item, "now");

    expect(Object.keys(state)).toEqual(["http://localhost:5173/settings"]);
    expect(state["http://localhost:5173/settings"]?.items).toHaveLength(1);
  });

  it("clears one page draft", () => {
    const state = addBrowserDraftItem(createBrowserDraftState(), page, item, "now");
    const next = clearBrowserDraft(state, "http://localhost:5173/settings");

    expect(next["http://localhost:5173/settings"]).toBeUndefined();
  });
});
