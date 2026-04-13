import { describe, expect, it } from "vitest";

import { getPageDraftKey } from "../../src/extension/runtime/pageKey";

describe("getPageDraftKey", () => {
  it("groups drafts by the full page URL including query string", () => {
    expect(
      getPageDraftKey("http://127.0.0.1:3000/settings/profile?tab=privacy#section-2")
    ).toBe("http://127.0.0.1:3000/settings/profile?tab=privacy");
  });

  it("keeps distinct paths separate", () => {
    expect(getPageDraftKey("http://localhost:5173/a")).not.toBe(
      getPageDraftKey("http://localhost:5173/b")
    );
  });
});
