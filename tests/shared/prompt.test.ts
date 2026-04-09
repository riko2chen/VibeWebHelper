import { describe, expect, it } from "vitest";

import { buildTaskPrompt } from "../../src/shared/prompt";
import type { TaskPacket } from "../../src/shared/types";

const baseTask: TaskPacket = {
  taskId: "task_001",
  mode: "page_batch",
  page: {
    url: "http://127.0.0.1:3000/settings/profile",
    title: "Profile Settings",
    detectedFramework: "React"
  },
  projectMatch: {
    status: "matched",
    projectRoot: "/Users/mads/Project/foo",
    confidence: 0.86,
    reason: "matched localhost:3000 to configured project",
    frameworkHints: ["Vite", "React"]
  },
  items: [
    {
      itemId: "item_1",
      selectors: {
        css: ["[data-testid='save-button']", "button[type='submit']"],
        xpath: ["//button[@type='submit']"]
      },
      elementText: "Save",
      htmlSnippet: "<button type='submit'>Save</button>",
      contextText: "Profile changes are not saved until you click Save.",
      rect: {
        x: 120,
        y: 80,
        width: 88,
        height: 32
      },
      instruction: "Make this a clearer primary CTA and reduce border radius.",
      capturedAt: "2026-04-10T02:30:00+08:00"
    }
  ]
};

describe("buildTaskPrompt", () => {
  it("renders page-batch prompts with item detail", () => {
    const prompt = buildTaskPrompt(baseTask);

    expect(prompt).toContain("# Task");
    expect(prompt).toContain("Profile Settings");
    expect(prompt).toContain("### Item 1");
    expect(prompt).toContain("[data-testid='save-button']");
    expect(prompt).toContain("Prefer component-level fixes");
  });

  it("uses the single-item heading for single mode", () => {
    const prompt = buildTaskPrompt({
      ...baseTask,
      mode: "single"
    });

    expect(prompt).toContain("Update the targeted UI based on the following browser capture.");
  });
});
