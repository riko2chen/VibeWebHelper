import { createDialog } from "./dialog";
import { createInspector } from "./inspector";
import { createOverlay } from "./overlay";
import { createStyleEditor, isTextElement } from "./styleEditor";
import { createDragMode, type DragRecord } from "./dragMode";
import { SETTINGS_STORAGE_KEY, mergeSettings, type ExtensionSettings } from "../runtime/messages";
import { buildBrowserEditPrompt } from "../export/formatters";
import { getBrowserLanguage, getEffectiveLocale, t } from "../runtime/i18n";
import type { BrowserCaptureMessage, BrowserEditDraft, BrowserSetCaptureMessage } from "../runtime/types";
import { getPageDraftKey } from "../runtime/pageKey";
import { getSelectorCandidates } from "../../shared/selectors";
import type { EditItem, PageContext } from "../../shared/types";

declare global {
  interface Window {
    __vibeWebHelperInitialized__?: boolean;
  }
}

const loadSettings = async (): Promise<ExtensionSettings> => {
  const storage = chrome?.storage?.local;
  if (!storage) {
    return { language: "system" };
  }

  return new Promise((resolve) => {
    storage.get(SETTINGS_STORAGE_KEY, (result) => {
      resolve(mergeSettings(result[SETTINGS_STORAGE_KEY] as Partial<ExtensionSettings> | undefined));
    });
  });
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
  Object.assign(toast.style, {
    position: "fixed",
    bottom: "20px",
    left: "50%",
    transform: "translateX(-50%) translateY(6px)",
    padding: "6px 14px",
    borderRadius: "6px",
    background: "#2c2c2c",
    border: "1px solid rgba(255,255,255,0.08)",
    color: "#fff",
    fontSize: "12px",
    fontWeight: "500",
    fontFamily: "-apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif",
    zIndex: "2147483647",
    boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
    opacity: "0",
    transition: "all 200ms cubic-bezier(0.2,0,0,1)",
    whiteSpace: "nowrap"
  });
  root.append(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateX(-50%) translateY(0)";
  });

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-50%) translateY(6px)";
    setTimeout(() => toast.remove(), 200);
  }, 2000);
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

  // Track drag records by elementKey so repeated drags update the same side-panel item
  const dragItemIds = new Map<string, string>();

  const getLocale = () => getEffectiveLocale(settings.language, getBrowserLanguage());

  /* ── Shared capture helper ── */

  const captureAndNotify = async (element: Element, instruction: string) => {
    const locale = getLocale();
    const page = getPageContext();
    const pageKey = getPageDraftKey(page.url);
    const item = createEditItem(element, instruction);
    const singleDraft: BrowserEditDraft = {
      pageKey,
      page,
      items: [item],
      updatedAt: item.capturedAt
    };
    const copiedPrompt = buildBrowserEditPrompt(singleDraft, { locale });

    let copied = false;
    try {
      await navigator.clipboard.writeText(copiedPrompt);
      copied = true;
    } catch {
      copied = false;
    }

    await notifyCapture(page, item, copiedPrompt);
    renderToast(
      root,
      copied ? t(locale, "content.toastCopied") : t(locale, "content.toastCaptured")
    );
    return item;
  };

  /* ── Drag mode ── */

  const dragMode = createDragMode({
    ignoreRoot: root,
    onDragEnd: async (record: DragRecord, target: HTMLElement) => {
      const instruction = `Move element: (${record.from.x}, ${record.from.y}) → (${record.to.x}, ${record.to.y})`;
      const existingItemId = dragItemIds.get(record.elementKey);

      if (existingItemId) {
        const page = getPageContext();
        const item = createEditItem(target, instruction);
        item.itemId = existingItemId;

        const message: BrowserCaptureMessage = {
          type: "vibe-web-helper:capture-item",
          page,
          item,
          copiedPrompt: instruction
        };
        await chrome.runtime.sendMessage(message);
        renderToast(root, t(getLocale(), "content.toastCaptured"));
      } else {
        const item = await captureAndNotify(target, instruction);
        dragItemIds.set(record.elementKey, item.itemId);
      }
    }
  });

  /* ── Original dialog (for non-text elements) ── */

  const dialog = createDialog({
    copy: {
      placeholder: t(getLocale(), "dialog.placeholder"),
      cancel: t(getLocale(), "dialog.cancel"),
      save: t(getLocale(), "dialog.save"),
      dragMode: t(getLocale(), "editor.dragMode"),
      empty: t(getLocale(), "dialog.empty")
    },
    onSubmit: async ({ instruction }) => {
      if (!selectedElement) return;
      await captureAndNotify(selectedElement, instruction);
      dialog.close();
      selectedElement = null;
      overlay.clear();
    },
    onCancel: () => {
      selectedElement = null;
      overlay.clear();
    },
    onDragModeRequest: (target) => {
      dialog.close();
      overlay.clear();
      dragMode.activate(target);
      renderToast(root, t(getLocale(), "content.toastDragMode"));
    }
  });

  /* ── Style editor (for text/button elements — includes textarea) ── */

  const styleEditor = createStyleEditor({
    onSave: async ({ instruction }) => {
      if (!selectedElement) return;
      await captureAndNotify(selectedElement, instruction);
      selectedElement = null;
      overlay.clear();
    },
    onCancel: () => {
      selectedElement = null;
      overlay.clear();
    },
    onDragModeRequest: (target) => {
      styleEditor.close();
      overlay.clear();
      dragMode.activate(target);
      renderToast(root, t(getLocale(), "content.toastDragMode"));
    },
    copy: {
      save: t(getLocale(), "dialog.save"),
      cancel: t(getLocale(), "dialog.cancel"),
      dragMode: t(getLocale(), "editor.dragMode"),
      width: t(getLocale(), "editor.width"),
      height: t(getLocale(), "editor.height"),
      fontSize: t(getLocale(), "editor.fontSize"),
      fontWeight: t(getLocale(), "editor.fontWeight"),
      fontColor: t(getLocale(), "editor.fontColor"),
      placeholder: t(getLocale(), "dialog.placeholder"),
      empty: t(getLocale(), "dialog.empty")
    }
  });

  root.append(dialog.element, styleEditor.element);

  chrome.storage?.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local" || !changes[SETTINGS_STORAGE_KEY]) return;
    settings = mergeSettings(changes[SETTINGS_STORAGE_KEY].newValue as Partial<ExtensionSettings>);
    const locale = getLocale();
    const textarea = dialog.element.querySelector("textarea");
    if (textarea) textarea.placeholder = t(locale, "dialog.placeholder");
    const buttons = Array.from(dialog.element.querySelectorAll("button"));
    if (buttons[0]) buttons[0].textContent = t(locale, "editor.dragMode");
    if (buttons[1]) buttons[1].textContent = t(locale, "dialog.cancel");
    if (buttons[2]) buttons[2].textContent = t(locale, "dialog.save");
  });

  /* ── Inspector: starts DISABLED, background sends enable/disable ── */

  const inspector = createInspector({
    ignoreRoot: root,
    onHover: (element) => {
      if (!element) {
        overlay.clear();
        return;
      }
      if (dragMode.isActive()) return;
      overlay.highlight(element);
    },
    onCapture: (element) => {
      if (dragMode.isActive()) {
        dragMode.deactivate();
      }

      selectedElement = element;
      overlay.highlight(element);
      const titleText = `${element.tagName.toLowerCase()} · ${(trimText(element.textContent ?? "") || "empty").slice(0, 50)}`;
      const anchorRect = element.getBoundingClientRect();

      if (isTextElement(element)) {
        styleEditor.open({ target: element as HTMLElement, title: titleText, anchorRect });
      } else {
        dialog.open({ title: titleText, summary: "", target: element as HTMLElement, anchorRect });
      }
    }
  });

  // Start disabled — background will send enable when tab is activated
  inspector.setEnabled(false);

  // Listen for enable/disable from background
  chrome.runtime.onMessage.addListener((msg: BrowserSetCaptureMessage) => {
    if (msg.type === "vibe-web-helper:set-capture") {
      inspector.setEnabled(msg.enabled);
      if (!msg.enabled) {
        // Close any open popups when disabled
        dialog.close();
        styleEditor.close();
        dragMode.deactivate();
        overlay.clear();
        selectedElement = null;
      }
    }
  });
};

void initialize();
