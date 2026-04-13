import { describe, expect, it } from "vitest";

import { getOptionalHostPattern, isDefaultAllowedPage } from "../../src/extension/runtime/siteAccess";

describe("siteAccess", () => {
  it("allows localhost and 127.0.0.1 by default", () => {
    expect(isDefaultAllowedPage("http://localhost:5173/settings")).toBe(true);
    expect(isDefaultAllowedPage("http://127.0.0.1:3000/settings")).toBe(true);
  });

  it("does not allow external sites by default", () => {
    expect(isDefaultAllowedPage("https://example.com/settings")).toBe(false);
  });

  it("builds an optional host permission pattern from a page URL", () => {
    expect(getOptionalHostPattern("https://example.com/settings?a=1")).toBe("https://example.com/*");
  });
});
