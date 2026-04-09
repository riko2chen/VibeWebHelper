import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { IncomingMessage, ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Duplex } from "node:stream";

import { afterEach, describe, expect, it } from "vitest";

import { createRequestHandler } from "../../src/bridge/routes";

const tempRoots: string[] = [];

const createRoot = () => {
  const root = mkdtempSync(join(tmpdir(), "vibe-web-helper-route-"));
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

describe("createRequestHandler", () => {
  it("serves health and single-item capture", async () => {
    const outputRoot = createRoot();
    const handler = createRequestHandler({
      outputRoot,
      projectMappings: {
        "127.0.0.1:3000": "/Users/mads/Project/app-one"
      }
    });

    const healthJson = await invokeHandler(handler, "GET", "/health");
    expect(healthJson.ok).toBe(true);

    const captureJson = (await invokeHandler(handler, "POST", "/capture-item", {
      page: {
        url: "http://127.0.0.1:3000/settings",
        title: "Settings",
        detectedFramework: "React"
      },
      item: {
        itemId: "item_1",
        selectors: {
          css: ["button[type='submit']"],
          xpath: ["//button[@type='submit']"]
        },
        elementText: "Save",
        htmlSnippet: "<button type='submit'>Save</button>",
        contextText: "Save your changes",
        rect: {
          x: 1,
          y: 2,
          width: 3,
          height: 4
        },
        instruction: "Make this button clearer.",
        capturedAt: "2026-04-10T00:00:00.000Z"
      }
    })) as {
      promptPath: string;
      metaPath: string;
      taskId: string;
    };

    expect(captureJson.taskId).toBeTruthy();
    expect(readFileSync(captureJson.promptPath, "utf8")).toContain("Make this button clearer.");
  });
});

const invokeHandler = async (
  handler: ReturnType<typeof createRequestHandler>,
  method: string,
  url: string,
  body?: unknown
) => {
  const socket = new Duplex({
    read() {},
    write(_chunk, _encoding, callback) {
      callback();
    }
  });

  const request = new IncomingMessage(socket);
  request.method = method;
  request.url = url;
  if (body) {
    request.push(JSON.stringify(body));
  }
  request.push(null);

  const response = new ServerResponse(request);
  let rawBody = "";
  response.assignSocket(socket as never);
  response.write = new Proxy(response.write, {
    apply(target, thisArg, args) {
      rawBody += String(args[0] ?? "");
      return Reflect.apply(target, thisArg, args);
    }
  });
  response.end = new Proxy(response.end, {
    apply(target, thisArg, args) {
      rawBody += String(args[0] ?? "");
      return Reflect.apply(target, thisArg, args);
    }
  });

  await handler(request, response);
  return JSON.parse(rawBody) as Record<string, unknown>;
};
