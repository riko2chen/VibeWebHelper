import { createDialog } from "./dialog";
import { createInspector } from "./inspector";
import { createOverlay } from "./overlay";
import { SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS, mergeSettings, type ExtensionSettings } from "../runtime/messages";
import { buildBrowserEditPrompt } from "../../shared/browserPrompt";
import type { BrowserCaptureMessage, BrowserEditDraft } from "../../shared/browserTypes";
import { getPageDraftKey } from "../../shared/pageKey";
import { getSelectorCandidates } from "../../shared/selectors";
import type { EditItem, PageContext } from "../../shared/types";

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
  return mergeSettings(result[SETTINGS_STORAGE_KEY] as Partial<ExtensionSettings> | undefined);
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

const copyText = async (value: string) => {
  await navigator.clipboard.writeText(value);
};

const notifyCapture = async (page: PageContext, item: EditItem, copiedPrompt: string) => {
  const message: BrowserCaptureMessage = {
    type: "vibe-web-helper:capture-item",
    page,
    item,
    copiedPrompt
  };
  await chrome.runtime.sendMessage(message);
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

  let settings = await loadSettings();
  const root = createHostRoot();
  const overlay = createOverlay();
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
      const singleDraft: BrowserEditDraft = {
        pageKey,
        page,
        items: [item],
        updatedAt: item.capturedAt
      };
      const copiedPrompt = buildBrowserEditPrompt(singleDraft);
      let copied = false;

      dialog.setStatus("Saving to side panel...");
      if (settings.autoCopyOnCapture) {
        dialog.setStatus("Copying prompt and saving to side panel...");
        try {
          await copyText(copiedPrompt);
          copied = true;
        } catch {
          copied = false;
        }
      }
      await notifyCapture(page, item, copiedPrompt);
      renderToast(
        root,
        copied
          ? "Prompt copied. Open the side panel to review all captured edits."
          : "Captured. Open the side panel to copy the prompt."
      );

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

  chrome.storage?.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local" || !changes[SETTINGS_STORAGE_KEY]) {
      return;
    }
    settings = mergeSettings(changes[SETTINGS_STORAGE_KEY].newValue as Partial<ExtensionSettings>);
    if (!settings.enabled) {
      selectedElement = null;
      dialog.close();
      overlay.clear();
    }
  });

  createInspector({
    ignoreRoot: root,
    onHover: (element) => {
      if (!settings.enabled) {
        overlay.clear();
        return;
      }
      if (!element) {
        overlay.clear();
        return;
      }
      overlay.highlight(element);
    },
    onCapture: (element) => {
      if (!settings.enabled) {
        overlay.clear();
        return;
      }
      selectedElement = element;
      overlay.highlight(element);
      dialog.open({
        title: "Capture edit request",
        summary: `${element.tagName.toLowerCase()} • ${(trimText(element.textContent ?? "") || "empty element").slice(0, 80)}`,
        anchorRect: element.getBoundingClientRect()
      });
    }
  });
};

void initialize();
