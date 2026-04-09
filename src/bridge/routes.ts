import type { IncomingMessage, ServerResponse } from "node:http";

import { matchProject } from "./projectMatcher";
import { writeTaskArtifacts } from "./taskWriter";
import type { CaptureItemRequest, CapturePageBatchRequest, SendMode, TaskPacket } from "../shared/types";

type RequestHandlerOptions = {
  outputRoot: string;
  projectMappings: Record<string, string>;
};

const sendJson = (response: ServerResponse, statusCode: number, body: unknown) => {
  response.statusCode = statusCode;
  response.setHeader("content-type", "application/json; charset=utf-8");
  response.end(JSON.stringify(body));
};

const readJsonBody = async <T>(request: IncomingMessage): Promise<T> => {
  const chunks: Uint8Array[] = [];
  for await (const chunk of request) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as T;
};

const createTask = (
  mode: SendMode,
  request: CaptureItemRequest | CapturePageBatchRequest,
  projectMappings: Record<string, string>
): TaskPacket => {
  const hints = {
    scripts: request.page.detectedFramework ? [request.page.detectedFramework] : []
  };
  return {
    taskId: `task_${Date.now()}`,
    mode,
    page: request.page,
    projectMatch: matchProject(request.page.url, { ...projectMappings, ...(request.projectMappings ?? {}) }, hints),
    items: "item" in request ? [request.item] : request.items
  };
};

export const createRequestHandler =
  ({ outputRoot, projectMappings }: RequestHandlerOptions) =>
  async (request: IncomingMessage, response: ServerResponse) => {
    try {
      if (request.method === "GET" && request.url === "/health") {
        sendJson(response, 200, { ok: true });
        return;
      }

      if (request.method === "POST" && request.url === "/capture-item") {
        const body = await readJsonBody<CaptureItemRequest>(request);
        const task = createTask("single", body, projectMappings);
        const artifacts = writeTaskArtifacts(body.outputRoot || outputRoot, task);
        sendJson(response, 200, {
          taskId: task.taskId,
          mode: task.mode,
          projectMatch: task.projectMatch,
          promptPath: artifacts.promptPath,
          metaPath: artifacts.metaPath
        });
        return;
      }

      if (request.method === "POST" && request.url === "/capture-page-batch") {
        const body = await readJsonBody<CapturePageBatchRequest>(request);
        const task = createTask("page_batch", body, projectMappings);
        const artifacts = writeTaskArtifacts(body.outputRoot || outputRoot, task);
        sendJson(response, 200, {
          taskId: task.taskId,
          mode: task.mode,
          projectMatch: task.projectMatch,
          promptPath: artifacts.promptPath,
          metaPath: artifacts.metaPath
        });
        return;
      }

      if (request.method === "GET" && request.url?.startsWith("/projects/match?")) {
        const currentUrl = new URL(request.url, "http://127.0.0.1");
        const target = currentUrl.searchParams.get("url");
        if (!target) {
          sendJson(response, 400, { error: "missing_url" });
          return;
        }

        sendJson(response, 200, {
          projectMatch: matchProject(target, projectMappings)
        });
        return;
      }

      sendJson(response, 404, { error: "not_found" });
    } catch (error) {
      sendJson(response, 500, {
        error: "request_failed",
        message: error instanceof Error ? error.message : String(error)
      });
    }
  };
