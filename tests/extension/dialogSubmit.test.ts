import { beforeEach, describe, expect, it, vi } from "vitest";

import { createDialog } from "../../src/extension/content/dialog";

describe("dialog submit", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("closes after submit even when async submit is slow", async () => {
    vi.useFakeTimers();
    const dialog = createDialog({
      onSubmit: () =>
        new Promise<void>((resolve) => {
          window.setTimeout(resolve, 10_000);
        }),
      onCancel: vi.fn()
    });

    dialog.open({
      title: "Capture edit request",
      summary: "button · Save",
      anchorRect: { x: 20, y: 20, width: 80, height: 32 }
    });

    const textarea = dialog.element.querySelector("textarea");
    const button = Array.from(dialog.element.querySelectorAll("button")).find(
      (candidate) => candidate.textContent === "Save"
    );
    if (!textarea || !button) {
      throw new Error("missing dialog controls");
    }

    textarea.value = "Make this clearer.";
    button.click();
    await Promise.resolve();

    // Dialog uses a 180ms animation before setting display:none
    vi.advanceTimersByTime(200);
    expect(dialog.element.style.display).toBe("none");

    vi.useRealTimers();
  });

  it("renders only cancel and save actions", () => {
    const dialog = createDialog({
      onSubmit: vi.fn(),
      onCancel: vi.fn()
    });
    dialog.open({
      title: "Capture edit request",
      summary: "card · Hero",
      anchorRect: { x: 20, y: 20, width: 80, height: 32 }
    });

    const labels = Array.from(dialog.element.querySelectorAll("button")).map((candidate) => candidate.textContent);
    expect(labels).toEqual(["Cancel", "Save"]);
  });
});
