import { addDraftItem, createEmptyDraftState, removeDraftItem, updateDraftItemInstruction, type DraftState } from "./draftStore";
import { createDialog } from "./dialog";
import { createInspector } from "./inspector";
import { createOverlay } from "./overlay";
import { SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS, type ExtensionSettings } from "../runtime/messages";
import { getPageDraftKey } from "../../shared/pageKey";
import { getSelectorCandidates } from "../../shared/selectors";
import type { CaptureItemRequest, CapturePageBatchRequest, EditItem, PageContext } from "../../shared/types";

type BrowserStorage = {
  get: (key: string) => Promise<Record<string, unknown>>;
  set: (value: Record<string, unknown>) => Promise<void>;
};

declare global {
  interface Window {
    __vibeWebHelperInitialized__?: boolean;
  }
}

const getStorage = (): BrowserStorage | null => {
  const storage = chrome?.storage?.local;
  if (!storage) {
    return null;
  }

  return {
    get: (key) =>
      new Promise((resolve) => {
        storage.get(key, (result) => resolve(result));
      }),
    set: (value) =>
      new Promise((resolve) => {
        storage.set(value, () => resolve());
      })
  };
};

const loadSettings = async (): Promise<ExtensionSettings> => {
  const storage = getStorage();
  if (!storage) {
    return DEFAULT_SETTINGS;
  }

  const result = await storage.get(SETTINGS_STORAGE_KEY);
  return {
    ...DEFAULT_SETTINGS,
    ...(result[SETTINGS_STORAGE_KEY] as Partial<ExtensionSettings> | undefined)
  };
};

const getPageContext = (): PageContext => ({
  url: window.location.href,
  title: document.title || window.location.pathname,
  detectedFramework: document.querySelector('script[src*="@vite/client"]')
    ? "Vite"
    : document.querySelector('script[src*="_next"]')
      ? "Next.js"
      : null
});

const trimText = (value: string) => value.replace(/\s+/g, " ").trim();

const getContextText = (element: Element) => {
  const parentText = trimText(element.parentElement?.textContent ?? "");
  if (parentText && parentText !== trimText(element.textContent ?? "")) {
    return parentText.slice(0, 240);
  }
  return trimText(element.textContent ?? "").slice(0, 240);
};

const createEditItem = (element: Element, instruction: string): EditItem => {
  const rect = element.getBoundingClientRect();
  return {
    itemId: `item_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    selectors: getSelectorCandidates(element),
    elementText: trimText(element.textContent ?? ""),
    htmlSnippet: element.outerHTML.slice(0, 600),
    contextText: getContextText(element),
    rect: {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height
    },
    instruction,
    capturedAt: new Date().toISOString()
  };
};

const postJson = async (url: string, body: CaptureItemRequest | CapturePageBatchRequest) => {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`bridge request failed with ${response.status}`);
  }

  return (await response.json()) as {
    taskId: string;
    promptPath: string;
    metaPath: string;
    projectMatch: {
      projectRoot: string | null;
      status: string;
    };
  };
};

const createDraftPanel = (
  root: HTMLElement,
  onSendAll: () => Promise<void>,
  onRemove: (itemId: string) => void,
  onUpdate: (itemId: string, instruction: string) => void
) => {
  const shell = document.createElement("aside");
  shell.style.position = "fixed";
  shell.style.bottom = "24px";
  shell.style.right = "24px";
  shell.style.width = "340px";
  shell.style.maxHeight = "50vh";
  shell.style.overflow = "auto";
  shell.style.background = "#111827";
  shell.style.color = "#f9fafb";
  shell.style.padding = "14px";
  shell.style.borderRadius = "14px";
  shell.style.boxShadow = "0 16px 36px rgba(15, 23, 42, 0.35)";
  shell.style.fontFamily = "ui-sans-serif, system-ui, sans-serif";
  shell.style.zIndex = "2147483647";
  shell.style.display = "none";

  const heading = document.createElement("div");
  heading.style.display = "flex";
  heading.style.justifyContent = "space-between";
  heading.style.alignItems = "center";
  heading.style.marginBottom = "12px";

  const title = document.createElement("strong");
  title.textContent = "This page draft";

  const send = document.createElement("button");
  send.textContent = "Send page edits";
  send.type = "button";
  send.style.border = "none";
  send.style.borderRadius = "999px";
  send.style.padding = "8px 10px";
  send.style.cursor = "pointer";
  send.style.background = "#22c55e";
  send.style.color = "#052e16";
  send.addEventListener("click", () => {
    void onSendAll();
  });

  const list = document.createElement("div");
  list.style.display = "grid";
  list.style.gap = "10px";

  heading.append(title, send);
  shell.append(heading, list);
  root.append(shell);

  return {
    setVisible: (visible: boolean) => {
      shell.style.display = visible ? "block" : "none";
    },
    render: (items: EditItem[]) => {
      list.innerHTML = "";
      if (items.length === 0) {
        shell.style.display = "none";
        return;
      }

      shell.style.display = "block";
      for (const item of items) {
        const card = document.createElement("article");
        card.style.background = "#1f2937";
        card.style.padding = "10px";
        card.style.borderRadius = "12px";

        const label = document.createElement("p");
        label.textContent = item.elementText || item.selectors.css[0] || item.itemId;
        label.style.margin = "0 0 6px";
        label.style.fontWeight = "600";

        const textarea = document.createElement("textarea");
        textarea.value = item.instruction;
        textarea.rows = 3;
        textarea.style.width = "100%";
        textarea.style.boxSizing = "border-box";
        textarea.style.marginBottom = "8px";
        textarea.addEventListener("change", () => {
          onUpdate(item.itemId, textarea.value);
        });

        const remove = document.createElement("button");
        remove.textContent = "Remove";
        remove.type = "button";
        remove.style.border = "none";
        remove.style.borderRadius = "999px";
        remove.style.padding = "6px 10px";
        remove.style.cursor = "pointer";
        remove.addEventListener("click", () => {
          onRemove(item.itemId);
        });

        card.append(label, textarea, remove);
        list.append(card);
      }
    }
  };
};

const createHostRoot = () => {
  const root = document.createElement("div");
  root.setAttribute("data-vibe-web-helper", "root");
  document.body.append(root);
  return root;
};

const renderToast = (root: HTMLElement, message: string) => {
  const toast = document.createElement("div");
  toast.textContent = message;
  toast.style.position = "fixed";
  toast.style.bottom = "24px";
  toast.style.left = "24px";
  toast.style.padding = "10px 12px";
  toast.style.borderRadius = "12px";
  toast.style.background = "#020617";
  toast.style.color = "#e2e8f0";
  toast.style.zIndex = "2147483647";
  toast.style.fontFamily = "ui-sans-serif, system-ui, sans-serif";
  root.append(toast);
  window.setTimeout(() => toast.remove(), 4000);
};

const initialize = async () => {
  if (window.__vibeWebHelperInitialized__) {
    return;
  }
  window.__vibeWebHelperInitialized__ = true;

  const settings = await loadSettings();
  const root = createHostRoot();
  const overlay = createOverlay();
  let drafts: DraftState = createEmptyDraftState();
  let selectedElement: Element | null = null;

  const dialog = createDialog({
    onSubmit: async ({ instruction }) => {
      if (!selectedElement) {
        dialog.setStatus("No selected element.");
        return;
      }

      const page = getPageContext();
      const pageKey = getPageDraftKey(page.url);
      const item = createEditItem(selectedElement, instruction);

      if (settings.sendMode === "single") {
        dialog.setStatus("Sending to local bridge...");
        const result = await postJson(`${settings.bridgeUrl}/capture-item`, {
          page,
          item,
          projectMappings: settings.projectMappings,
          outputRoot: settings.outputRoot
        });
        renderToast(
          root,
          `Task ${result.taskId} ready. Prompt: ${result.promptPath} Project: ${result.projectMatch.projectRoot ?? result.projectMatch.status}`
        );
      } else {
        drafts = addDraftItem(drafts, pageKey, item);
        draftPanel.render(drafts[pageKey] ?? []);
        renderToast(root, `Added item to page draft (${drafts[pageKey]?.length ?? 0} total).`);
      }

      dialog.close();
      selectedElement = null;
      overlay.clear();
    },
    onCancel: () => {
      selectedElement = null;
      overlay.clear();
    }
  });

  root.append(dialog.element);

  const draftPanel = createDraftPanel(
    root,
    async () => {
      const page = getPageContext();
      const pageKey = getPageDraftKey(page.url);
      const items = drafts[pageKey] ?? [];
      if (items.length === 0) {
        renderToast(root, "No draft items for this page.");
        return;
      }
      const result = await postJson(`${settings.bridgeUrl}/capture-page-batch`, {
        page,
        items,
        projectMappings: settings.projectMappings,
        outputRoot: settings.outputRoot
      });
      drafts = {
        ...drafts,
        [pageKey]: []
      };
      draftPanel.render([]);
      renderToast(root, `Page task ${result.taskId} ready at ${result.promptPath}.`);
    },
    (itemId) => {
      const pageKey = getPageDraftKey(getPageContext().url);
      drafts = removeDraftItem(drafts, pageKey, itemId);
      draftPanel.render(drafts[pageKey] ?? []);
    },
    (itemId, instruction) => {
      const pageKey = getPageDraftKey(getPageContext().url);
      drafts = updateDraftItemInstruction(drafts, pageKey, itemId, instruction);
    }
  );

  createInspector({
    ignoreRoot: root,
    onHover: (element) => {
      if (!element) {
        overlay.clear();
        return;
      }
      overlay.highlight(element);
    },
    onCapture: (element) => {
      selectedElement = element;
      overlay.highlight(element);
      dialog.open({
        title: settings.sendMode === "single" ? "Send edit request" : "Add page edit request",
        summary: `${element.tagName.toLowerCase()} • ${(trimText(element.textContent ?? "") || "empty element").slice(0, 80)}`
      });
    }
  });

  draftPanel.setVisible(settings.sendMode === "page_batch");
};

void initialize();
