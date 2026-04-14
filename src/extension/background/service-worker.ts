import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY, ACTIVE_TABS_STORAGE_KEY, type ActiveTabsState } from "../runtime/messages";
import {
  addBrowserDraftItem,
  BROWSER_DRAFTS_STORAGE_KEY,
  createBrowserDraftState
} from "../runtime/browserDraftStore";
import type { BrowserEditDraftState, BrowserRuntimeMessage, BrowserSetCaptureMessage, BrowserSiteAccessResult } from "../runtime/types";
import { getOptionalHostPattern, isDefaultAllowedPage } from "../runtime/siteAccess";

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(SETTINGS_STORAGE_KEY, (result) => {
    if (!result[SETTINGS_STORAGE_KEY]) {
      chrome.storage.local.set({
        [SETTINGS_STORAGE_KEY]: DEFAULT_SETTINGS
      });
    }
  });
  // Clear stale active-tabs on install/update
  chrome.storage.local.set({ [ACTIVE_TABS_STORAGE_KEY]: {} });
});

/* ── Storage helpers ──────────────────── */

const getDrafts = async () =>
  new Promise<BrowserEditDraftState>((resolve) => {
    chrome.storage.local.get(BROWSER_DRAFTS_STORAGE_KEY, (result) => {
      resolve(
        (result[BROWSER_DRAFTS_STORAGE_KEY] as BrowserEditDraftState | undefined) ??
          createBrowserDraftState()
      );
    });
  });

const setDrafts = async (drafts: BrowserEditDraftState) =>
  new Promise<void>((resolve) => {
    chrome.storage.local.set(
      { [BROWSER_DRAFTS_STORAGE_KEY]: drafts },
      () => resolve()
    );
  });

const getActiveTabs = async () =>
  new Promise<ActiveTabsState>((resolve) => {
    chrome.storage.local.get(ACTIVE_TABS_STORAGE_KEY, (result) => {
      resolve((result[ACTIVE_TABS_STORAGE_KEY] as ActiveTabsState | undefined) ?? {});
    });
  });

const setActiveTabs = async (tabs: ActiveTabsState) =>
  new Promise<void>((resolve) => {
    chrome.storage.local.set(
      { [ACTIVE_TABS_STORAGE_KEY]: tabs },
      () => resolve()
    );
  });

/* ── Site access ─────────────────────── */

const getSiteAccess = async (url: string): Promise<BrowserSiteAccessResult> => {
  const defaultAllowed = isDefaultAllowedPage(url);
  let hasOptionalAccess = false;
  try {
    hasOptionalAccess = await chrome.permissions.contains({
      origins: [getOptionalHostPattern(url)]
    });
  } catch {
    hasOptionalAccess = false;
  }

  return {
    ok: true,
    defaultAllowed,
    hasOptionalAccess
  };
};

/* ── Content script injection ─────────── */

const injectTab = async (tabId: number) => {
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ["content.js"]
  });
};

const sendCaptureState = (tabId: number, enabled: boolean) => {
  const msg: BrowserSetCaptureMessage = { type: "vibe-web-helper:set-capture", enabled };
  chrome.tabs.sendMessage(tabId, msg).catch(() => {});
};

/* ── Tab activation / deactivation ────── */

const activateTab = async (tabId: number) => {
  const tabs = await getActiveTabs();
  tabs[String(tabId)] = true;
  await setActiveTabs(tabs);

  try {
    await injectTab(tabId);
  } catch {
    // Content script may already be injected
  }
  sendCaptureState(tabId, true);
};

const deactivateTab = async (tabId: number) => {
  const tabs = await getActiveTabs();
  delete tabs[String(tabId)];
  await setActiveTabs(tabs);

  sendCaptureState(tabId, false);
};

const deactivateAllTabsInWindow = async (windowId: number) => {
  const tabs = await getActiveTabs();
  const windowTabs = await chrome.tabs.query({ windowId });
  let changed = false;
  for (const tab of windowTabs) {
    if (typeof tab.id === "number" && tabs[String(tab.id)]) {
      delete tabs[String(tab.id)];
      sendCaptureState(tab.id, false);
      changed = true;
    }
  }
  if (changed) await setActiveTabs(tabs);
};

/* ── Re-inject on page navigation ─────── */

const injectTabIfActive = async (tab: chrome.tabs.Tab) => {
  if (typeof tab.id !== "number" || !tab.url) return;

  const access = await getSiteAccess(tab.url);
  if (!access.defaultAllowed && !access.hasOptionalAccess) return;

  const tabs = await getActiveTabs();
  if (!tabs[String(tab.id)]) return;

  // Check panel is still open for this window
  if (typeof tab.windowId === "number" && !panelWindowIds.has(tab.windowId)) {
    // Panel closed — clean up stale entry
    delete tabs[String(tab.id)];
    await setActiveTabs(tabs);
    return;
  }

  try {
    await injectTab(tab.id);
    sendCaptureState(tab.id, true);
  } catch {
    // Page unsupported
  }
};

/* ── Side panel open/close tracking ──── */

const panelWindowIds = new Set<number>();

const openSidePanelForSender = async (sender: chrome.runtime.MessageSender) => {
  if (typeof sender.tab?.windowId !== "number") return;
  await chrome.sidePanel.open({ windowId: sender.tab.windowId });
};

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== "vibe-web-helper:panel") return;

  port.onMessage.addListener((msg: { windowId?: number }) => {
    if (typeof msg.windowId !== "number") return;
    const wId = msg.windowId;
    panelWindowIds.add(wId);

    port.onDisconnect.addListener(() => {
      panelWindowIds.delete(wId);
      void deactivateAllTabsInWindow(wId);
    });
  });
});

/* ── Extension icon click ─────────────── */

chrome.action.onClicked.addListener((tab) => {
  if (typeof tab.windowId !== "number") return;
  void chrome.sidePanel.open({ windowId: tab.windowId });
});

/* ── Tab navigation / close cleanup ───── */

chrome.tabs.onUpdated.addListener((_tabId, info, tab) => {
  if (info.status === "complete") {
    void injectTabIfActive(tab);
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  // Clean up stale entry when tab is closed
  void (async () => {
    const tabs = await getActiveTabs();
    if (tabs[String(tabId)]) {
      delete tabs[String(tabId)];
      await setActiveTabs(tabs);
    }
  })();
});

/* ── Message handling ────────────────── */

chrome.runtime.onMessage.addListener((message: BrowserRuntimeMessage, sender, sendResponse) => {
  if (message.type === "vibe-web-helper:get-site-access") {
    void (async () => {
      sendResponse(await getSiteAccess(message.url));
    })();
    return true;
  }

  if (message.type === "vibe-web-helper:activate-tab") {
    void (async () => {
      await activateTab(message.tabId);
      sendResponse({ ok: true });
    })();
    return true;
  }

  if (message.type === "vibe-web-helper:deactivate-tab") {
    void (async () => {
      await deactivateTab(message.tabId);
      sendResponse({ ok: true });
    })();
    return true;
  }

  if (message.type === "vibe-web-helper:is-tab-active") {
    void (async () => {
      const tabs = await getActiveTabs();
      sendResponse({ active: Boolean(tabs[String(message.tabId)]) });
    })();
    return true;
  }

  if (message.type === "vibe-web-helper:inject-current-tab") {
    void (async () => {
      try {
        await injectTab(message.tabId);
        sendResponse({
          ok: true,
          defaultAllowed: isDefaultAllowedPage(message.url),
          hasOptionalAccess: true
        } satisfies BrowserSiteAccessResult);
      } catch (error) {
        sendResponse({
          ok: false,
          defaultAllowed: isDefaultAllowedPage(message.url),
          hasOptionalAccess: false,
          error: error instanceof Error ? error.message : String(error)
        } satisfies BrowserSiteAccessResult);
      }
    })();
    return true;
  }

  if (message.type !== "vibe-web-helper:capture-item") {
    return false;
  }

  void (async () => {
    const drafts = await getDrafts();
    const nextDrafts = addBrowserDraftItem(drafts, message.page, message.item, new Date().toISOString());
    await setDrafts(nextDrafts);

    await openSidePanelForSender(sender);

    void chrome.runtime.sendMessage({
      type: "vibe-web-helper:drafts-changed",
      pageKey: message.page.url
    } satisfies BrowserRuntimeMessage);

    sendResponse({ ok: true });
  })();

  return true;
});
