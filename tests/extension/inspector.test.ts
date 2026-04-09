import { beforeEach, describe, expect, it, vi } from "vitest";

import { createInspector } from "../../src/extension/content/inspector";

describe("inspector", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("tracks hovered elements only while shift is held", () => {
    const target = document.createElement("button");
    document.body.append(target);
    const onHover = vi.fn();
    const inspector = createInspector({
      ignoreRoot: null,
      onHover,
      onCapture: vi.fn()
    });

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" }));
    target.dispatchEvent(new MouseEvent("pointermove", { bubbles: true }));

    expect(onHover).toHaveBeenCalledWith(target);

    inspector.cleanup();
  });

  it("ignores extension-owned elements", () => {
    const extensionRoot = document.createElement("div");
    const target = document.createElement("button");
    extensionRoot.append(target);
    document.body.append(extensionRoot);
    const onHover = vi.fn();
    const inspector = createInspector({
      ignoreRoot: extensionRoot,
      onHover,
      onCapture: vi.fn()
    });

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" }));
    target.dispatchEvent(new MouseEvent("pointermove", { bubbles: true }));

    expect(onHover).not.toHaveBeenCalled();

    inspector.cleanup();
  });

  it("captures the clicked element while shift is held", () => {
    const target = document.createElement("button");
    target.textContent = "Save";
    document.body.append(target);
    const onCapture = vi.fn();
    const inspector = createInspector({
      ignoreRoot: null,
      onHover: vi.fn(),
      onCapture
    });

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" }));
    target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey: true }));

    expect(onCapture).toHaveBeenCalledWith(target);

    inspector.cleanup();
  });
});
