import { describe, expect, it } from "vitest";

import { addDraftItem, createEmptyDraftState, removeDraftItem, updateDraftItemInstruction } from "../../src/extension/content/draftStore";
import type { EditItem } from "../../src/shared/types";

const item = (id: string, instruction: string): EditItem => ({
  itemId: id,
  selectors: {
    css: [`[data-test='${id}']`],
    xpath: [`//*[@data-test='${id}']`]
  },
  elementText: id,
  htmlSnippet: `<div data-test="${id}">${id}</div>`,
  contextText: `${id} context`,
  rect: {
    x: 0,
    y: 0,
    width: 10,
    height: 10
  },
  instruction,
  capturedAt: "2026-04-10T00:00:00.000Z"
});

describe("draftStore", () => {
  it("adds items to the matching page draft", () => {
    const state = addDraftItem(createEmptyDraftState(), "http://localhost:3000/a", item("one", "A"));

    expect(state["http://localhost:3000/a"]).toHaveLength(1);
  });

  it("updates a draft item instruction in place", () => {
    const withItem = addDraftItem(createEmptyDraftState(), "http://localhost:3000/a", item("one", "A"));
    const updated = updateDraftItemInstruction(withItem, "http://localhost:3000/a", "one", "B");

    expect(updated["http://localhost:3000/a"][0]?.instruction).toBe("B");
  });

  it("removes a draft item and leaves other pages untouched", () => {
    const start = addDraftItem(
      addDraftItem(createEmptyDraftState(), "http://localhost:3000/a", item("one", "A")),
      "http://localhost:3000/b",
      item("two", "B")
    );

    const next = removeDraftItem(start, "http://localhost:3000/a", "one");

    expect(next["http://localhost:3000/a"]).toHaveLength(0);
    expect(next["http://localhost:3000/b"]).toHaveLength(1);
  });
});
