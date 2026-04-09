import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { writeTaskArtifacts } from "../../src/bridge/taskWriter";
import type { TaskPacket } from "../../src/shared/types";

const tempRoots: string[] = [];

const createRoot = () => {
  const root = mkdtempSync(join(tmpdir(), "vibe-web-helper-"));
  tempRoots.push(root);
  return root;
};

afterEach(() => {
  while (tempRoots.length > 0) {
    const root = tempRoots.pop();
    if (root) {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

const baseTask: TaskPacket = {
  taskId: "task_001",
  mode: "single",
  page: {
    url: "http://127.0.0.1:3000/settings",
    title: "Settings",
    detectedFramework: "React"
  },
  projectMatch: {
    status: "matched",
    projectRoot: "/Users/mads/Project/app-one",
    confidence: 1,
    reason: "configured mapping",
    frameworkHints: ["React"]
  },
  items: [
    {
      itemId: "item_1",
      selectors: {
        css: ["button[type='submit']"],
        xpath: ["//button[@type='submit']"]
      },
      elementText: "Save",
      htmlSnippet: "<button type='submit'>Save</button>",
      contextText: "Save your changes",
      rect: { x: 1, y: 2, width: 3, height: 4 },
      instruction: "Make this button clearer.",
      capturedAt: "2026-04-10T00:00:00.000Z"
    }
  ]
};

describe("writeTaskArtifacts", () => {
  it("writes prompt and metadata files for a task", () => {
    const output = writeTaskArtifacts(createRoot(), baseTask);

    const prompt = readFileSync(output.promptPath, "utf8");
    const meta = JSON.parse(readFileSync(output.metaPath, "utf8")) as TaskPacket;

    expect(prompt).toContain("Make this button clearer.");
    expect(meta.taskId).toBe("task_001");
  });
});
