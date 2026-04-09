import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { buildTaskPrompt } from "../shared/prompt";
import type { TaskPacket } from "../shared/types";

export type TaskArtifacts = {
  taskDir: string;
  promptPath: string;
  metaPath: string;
  itemsPath: string;
};

export const writeTaskArtifacts = (rootDir: string, task: TaskPacket): TaskArtifacts => {
  const taskDir = join(rootDir, task.taskId);
  mkdirSync(taskDir, { recursive: true });

  const promptPath = join(taskDir, "prompt.md");
  const metaPath = join(taskDir, "meta.json");
  const itemsPath = join(taskDir, "items.json");

  writeFileSync(promptPath, buildTaskPrompt(task));
  writeFileSync(metaPath, JSON.stringify(task, null, 2));
  writeFileSync(itemsPath, JSON.stringify(task.items, null, 2));

  return {
    taskDir,
    promptPath,
    metaPath,
    itemsPath
  };
};
