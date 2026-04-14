import {
  BROWSER_DRAFTS_STORAGE_KEY,
  clearBrowserDraft,
  removeBrowserDraftItem,
  updateBrowserDraftItem
} from "../runtime/browserDraftStore";
import { buildBrowserEditPrompt, formatDraftAsJson, formatDraftAsMarkdown, getDraftExportBaseName } from "../export/formatters";
import { downloadTextFile } from "../export/download";
import { getBrowserLanguage, getEffectiveLocale, t } from "../runtime/i18n";
import { mergeSettings, SETTINGS_STORAGE_KEY, ACTIVE_TABS_STORAGE_KEY, type ExtensionSettings } from "../runtime/messages";
import { renderAccessMarkup, renderInactiveMarkup, renderWorkspaceMarkup } from "./view";
import type {
  BrowserEditDraft,
  BrowserEditDraftState,
  BrowserRuntimeMessage,
  BrowserSiteAccessResult
} from "../runtime/types";
import { getPageDraftKey } from "../runtime/pageKey";
import { getOptionalHostPattern, isDefaultAllowedPage } from "../runtime/siteAccess";

const app = document.getElementById("app");
if (!app) throw new Error("Missing #app");

/* ── Register panel port so background can track open/close ── */

const panelPort = chrome.runtime.connect({ name: "vibe-web-helper:panel" });
void chrome.windows.getCurrent().then((win) => {
  if (typeof win.id === "number") {
    panelPort.postMessage({ windowId: win.id });
  }
});

/* ── Storage helpers ──────────────────── */

const getActiveTab = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
};

const getDrafts = async () =>
  new Promise<BrowserEditDraftState>((resolve) => {
    chrome.storage.local.get(BROWSER_DRAFTS_STORAGE_KEY, (r) => {
      resolve((r[BROWSER_DRAFTS_STORAGE_KEY] as BrowserEditDraftState | undefined) ?? {});
    });
  });

const getSettings = async () =>
  new Promise<ExtensionSettings>((resolve) => {
    chrome.storage.local.get(SETTINGS_STORAGE_KEY, (r) => {
      resolve(mergeSettings(r[SETTINGS_STORAGE_KEY] as Partial<ExtensionSettings> | undefined));
    });
  });

const saveSettings = async (s: ExtensionSettings) =>
  new Promise<void>((resolve) => {
    chrome.storage.local.set({ [SETTINGS_STORAGE_KEY]: s }, () => resolve());
  });

const setDrafts = async (d: BrowserEditDraftState) =>
  new Promise<void>((resolve) => {
    chrome.storage.local.set({ [BROWSER_DRAFTS_STORAGE_KEY]: d }, () => resolve());
  });

const isTabActive = async (tabId: number) => {
  const r = (await chrome.runtime.sendMessage({
    type: "vibe-web-helper:is-tab-active", tabId
  } satisfies BrowserRuntimeMessage)) as { active: boolean };
  return r.active;
};

const activateTab = async (tabId: number) => {
  await chrome.runtime.sendMessage({
    type: "vibe-web-helper:activate-tab", tabId
  } satisfies BrowserRuntimeMessage);
};

const deactivateTab = async (tabId: number) => {
  await chrome.runtime.sendMessage({
    type: "vibe-web-helper:deactivate-tab", tabId
  } satisfies BrowserRuntimeMessage);
};

const copyPrompt = async (draft: BrowserEditDraft, itemIds?: string[]) => {
  const s = await getSettings();
  const locale = getEffectiveLocale(s.language, getBrowserLanguage());
  await navigator.clipboard.writeText(buildBrowserEditPrompt(draft, { itemIds, locale }));
};

const exportDraft = async (draft: BrowserEditDraft, format: "md" | "json") => {
  const s = await getSettings();
  const locale = getEffectiveLocale(s.language, getBrowserLanguage());
  const baseName = getDraftExportBaseName(draft);
  if (format === "md") {
    downloadTextFile(`${baseName}.md`, formatDraftAsMarkdown({ ...draft }, locale), "text/markdown");
  } else {
    downloadTextFile(`${baseName}.json`, formatDraftAsJson(draft), "application/json");
  }
};

const getSiteAccess = async (url: string) =>
  chrome.runtime.sendMessage({
    type: "vibe-web-helper:get-site-access", url
  } satisfies BrowserRuntimeMessage) as Promise<BrowserSiteAccessResult>;

/* ── Status flash ─────────────────────── */

let statusTimer: ReturnType<typeof setTimeout> | undefined;
const flash = (msg: string) => {
  const el = app.querySelector<HTMLElement>("#status");
  if (!el) return;
  clearTimeout(statusTimer);
  el.textContent = msg;
  statusTimer = setTimeout(() => { el.textContent = ""; }, 1800);
};

/* ── Inline language switcher ─────────── */

const wireLangSelect = (settings: ExtensionSettings) => {
  app.querySelector<HTMLSelectElement>("#langSelect")?.addEventListener("change", async (ev) => {
    const select = ev.currentTarget as HTMLSelectElement;
    await saveSettings({ ...settings, language: select.value as ExtensionSettings["language"] });
  });
};

/* ── Render: inactive ─────────────────── */

const showInactive = async (url?: string, tabId?: number) => {
  const settings = await getSettings();
  const locale = getEffectiveLocale(settings.language, getBrowserLanguage());
  app.innerHTML = renderInactiveMarkup(locale, settings, url);

  if (tabId !== undefined) {
    app.querySelector("#activateToggle")?.addEventListener("click", async () => {
      await activateTab(tabId);
      await render();
    });
  }
  wireLangSelect(settings);
};

/* ── Render: access request ───────────── */

const showAccess = async (tab: chrome.tabs.Tab) => {
  const settings = await getSettings();
  const locale = getEffectiveLocale(settings.language, getBrowserLanguage());
  app.innerHTML = renderAccessMarkup(tab.url, locale);

  app.querySelector("#enableSite")?.addEventListener("click", async () => {
    if (!tab.id || !tab.url) return;
    const granted = await chrome.permissions.request({ origins: [getOptionalHostPattern(tab.url)] });
    if (!granted) {
      const el = app.querySelector<HTMLElement>("#status");
      if (el) el.textContent = t(locale, "panel.access.denied");
      return;
    }
    await chrome.runtime.sendMessage({
      type: "vibe-web-helper:inject-current-tab",
      tabId: tab.id, url: tab.url
    } satisfies BrowserRuntimeMessage);
    await render();
  });
};

/* ── Render: workspace ────────────────── */

const showWorkspace = async (
  draft: BrowserEditDraft | null,
  drafts: BrowserEditDraftState,
  pageKey: string,
  tabId: number
) => {
  const settings = await getSettings();
  const locale = getEffectiveLocale(settings.language, getBrowserLanguage());
  app.innerHTML = renderWorkspaceMarkup(draft, locale, settings);

  const toggleBtn = app.querySelector<HTMLButtonElement>("#activateToggle");
  toggleBtn?.addEventListener("click", async () => {
    const isOn = toggleBtn.classList.contains("workspace-toggle--on");
    if (isOn) {
      await deactivateTab(tabId);
      toggleBtn.classList.remove("workspace-toggle--on");
      toggleBtn.classList.add("workspace-toggle--off");
      toggleBtn.textContent = t(locale, "panel.activate");
    } else {
      await activateTab(tabId);
      toggleBtn.classList.remove("workspace-toggle--off");
      toggleBtn.classList.add("workspace-toggle--on");
      toggleBtn.textContent = t(locale, "panel.deactivate");
    }
  });

  wireLangSelect(settings);

  if (!draft || draft.items.length === 0) return;

  app.querySelector("#copyAll")?.addEventListener("click", async () => {
    await copyPrompt(draft);
    flash(t(locale, "panel.status.copiedPage"));
  });

  app.querySelector("#exportMarkdown")?.addEventListener("click", async () => {
    try { await exportDraft(draft, "md"); flash(t(locale, "panel.status.exportedMarkdown")); }
    catch (e) { flash(e instanceof Error ? e.message : String(e)); }
  });

  app.querySelector("#exportJson")?.addEventListener("click", async () => {
    try { await exportDraft(draft, "json"); flash(t(locale, "panel.status.exportedJson")); }
    catch (e) { flash(e instanceof Error ? e.message : String(e)); }
  });

  app.querySelector("#clearPage")?.addEventListener("click", async () => {
    await setDrafts(clearBrowserDraft(drafts, draft.pageKey));
    flash(t(locale, "panel.status.cleared"));
    await render();
  });

  app.querySelectorAll<HTMLElement>(".item").forEach((el) => {
    const itemId = el.dataset.itemId;
    if (!itemId) return;

    el.querySelector("[data-action='copy-one']")?.addEventListener("click", async () => {
      await copyPrompt(draft, [itemId]);
      flash(t(locale, "panel.status.copiedItem"));
    });

    el.querySelector("[data-action='remove']")?.addEventListener("click", async () => {
      await setDrafts(removeBrowserDraftItem(drafts, draft.pageKey, itemId, new Date().toISOString()));
      await render();
    });

    el.querySelector<HTMLTextAreaElement>("[data-action='instruction']")?.addEventListener("change", async (ev) => {
      const ta = ev.currentTarget as HTMLTextAreaElement | null;
      if (!ta) return;
      await setDrafts(updateBrowserDraftItem(drafts, draft.pageKey, itemId, ta.value, new Date().toISOString()));
      flash(t(locale, "panel.status.updated"));
    });
  });
};

/* ── Main render ──────────────────────── */

const render = async () => {
  const tab = await getActiveTab();

  if (!tab?.url || typeof tab.id !== "number") {
    await showInactive();
    return;
  }

  if (!isDefaultAllowedPage(tab.url)) {
    const access = await getSiteAccess(tab.url);
    if (!access.hasOptionalAccess) {
      await showAccess(tab);
      return;
    }
  }

  const active = await isTabActive(tab.id);

  if (!active) {
    await showInactive(tab.url, tab.id);
    return;
  }

  const pageKey = getPageDraftKey(tab.url);
  const drafts = await getDrafts();
  const draft = drafts[pageKey] ?? null;
  await showWorkspace(draft, drafts, pageKey, tab.id);
};

/* ── Listeners ────────────────────────── */

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && (changes[BROWSER_DRAFTS_STORAGE_KEY] || changes[SETTINGS_STORAGE_KEY] || changes[ACTIVE_TABS_STORAGE_KEY])) {
    void render();
  }
});

chrome.runtime.onMessage.addListener((msg: BrowserRuntimeMessage) => {
  if (msg.type === "vibe-web-helper:drafts-changed") void render();
});

chrome.tabs.onActivated.addListener(() => void render());
chrome.tabs.onUpdated.addListener((_id, info) => { if (info.status === "complete") void render(); });

void render();
