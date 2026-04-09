import { describe, expect, it } from "vitest";

import { matchProject } from "../../src/bridge/projectMatcher";

describe("matchProject", () => {
  it("returns a matched result for an explicit host-port mapping", () => {
    const result = matchProject("http://127.0.0.1:3000/settings", {
      "127.0.0.1:3000": "/Users/mads/Project/app-one"
    });

    expect(result.status).toBe("matched");
    expect(result.projectRoot).toBe("/Users/mads/Project/app-one");
  });

  it("returns an ambiguous result when only framework hints exist", () => {
    const result = matchProject("http://localhost:5173", {}, {
      scripts: ["/@vite/client", "/src/main.tsx"]
    });

    expect(result.status).toBe("ambiguous");
    expect(result.frameworkHints).toContain("Vite");
  });

  it("returns unmatched when there are no signals", () => {
    const result = matchProject("http://localhost:4000", {});

    expect(result.status).toBe("unmatched");
    expect(result.projectRoot).toBeNull();
  });
});
