import { describe, expect, it } from "vitest";

import { getDialogPosition } from "../../src/extension/content/dialog";

describe("getDialogPosition", () => {
  it("places the dialog near the selected element", () => {
    const position = getDialogPosition(
      { x: 100, y: 80, width: 120, height: 40 },
      { width: 1000, height: 800 },
      { width: 320, height: 220 }
    );

    expect(position.left).toBe(100);
    // GAP=10, so top = 80 + 40 + 10 = 130
    expect(position.top).toBe(130);
  });

  it("keeps the dialog inside the viewport", () => {
    const position = getDialogPosition(
      { x: 900, y: 760, width: 120, height: 40 },
      { width: 1000, height: 800 },
      { width: 320, height: 220 }
    );

    // EDGE=12, so max left = 1000-320-12 = 668, max top = 800-220-12 = 568
    expect(position.left).toBeLessThanOrEqual(668);
    expect(position.top).toBeLessThanOrEqual(568);
  });
});
