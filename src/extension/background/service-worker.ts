import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY, ACTIVE_PAGES_STORAGE_KEY, type ActivePagesState } from "../runtime/messages";
import {
  addBrowserDraftItem,
  BROWSER_DRAFTS_STORAGE_KEY,
  createBrowserDraftState
} from "../runtime/browserDraftStore";
import type { BrowserEditDraftState, BrowserRuntimeMessage, BrowserSiteAccessResult } from "../runtime/types";
import { getOptionalHostPattern, isDefaultAllowedPage } from "../runtime/siteAccess";
import { getPageDraftKey } from "../runtime/pageKey";

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(SETTINGS_STORAGE_KEY, (result) => {
    if (!result[SETTINGS_STORAGE_KEY]) {
      chrome.storage.local.set({
        [SETTINGS_STORAGE_KEY]: DEFAULT_SETTINGS
      });
    }
  });
});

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
      {
        [BROWSER_DRAFTS_STORAGE_KEY]: drafts
      },
      () => resolve()
    );
  });

const getActivePages = async () =>
  new Promise<ActivePagesState>((resolve) => {
    chrome.storage.local.get(ACTIVE_PAGES_STORAGE_KEY, (result) => {
      resolve((result[ACTIVE_PAGES_STORAGE_KEY] as ActivePagesState | undefined) ?? {});
    });
  });

const setActivePages = async (pages: ActivePagesState) =>
  new Promise<void>((resolve) => {
    chrome.storage.local.set(
      { [ACTIVE_PAGES_STORAGE_KEY]: pages },
      () => resolve()
    );
  });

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

const injectTab = async (tabId: number) => {
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ["content.js"]
  });
};

const injectTabIfActivePage = async (tab: chrome.tabs.Tab) => {
  if (typeof tab.id !== "number" || !tab.url) {
    return;
  }

  const access = await getSiteAccess(tab.url);
  if (!access.defaultAllowed && !access.hasOptionalAccess) {
    return;
  }

  const pageKey = getPageDraftKey(tab.url);
  const activePages = await getActivePages();
  if (!activePages[pageKey]) {
    return;
  }

  try {
    await injectTab(tab.id);
  } catch {
    // Content script may already be injected or page unsupported.
  }
};

const openSidePanelForSender = async (sender: chrome.runtime.MessageSender) => {
  if (typeof sender.tab?.windowId !== "number") {
    return;
  }

  await chrome.sidePanel.open({
    windowId: sender.tab.windowId
  });
};

chrome.action.onClicked.addListener((tab) => {
  if (typeof tab.windowId !== "number") {
    return;
  }

  void chrome.sidePanel.open({
    windowId: tab.windowId
  });
});

chrome.tabs.onUpdated.addListener((_tabId, info, tab) => {
  if (info.status === "complete") {
    void injectTabIfActivePage(tab);
  }
});

chrome.runtime.onMessage.addListener((message: BrowserRuntimeMessage, sender, sendResponse) => {
  if (message.type === "vibe-web-helper:get-site-access") {
    void (async () => {
      sendResponse(await getSiteAccess(message.url));
    })();
    return true;
  }

  if (message.type === "vibe-web-helper:activate-page") {
    void (async () => {
      const activePages = await getActivePages();
      activePages[message.pageKey] = true;
      await setActivePages(activePages);

      // Inject the content script into the tab
      try {
        await injectTab(message.tabId);
        sendResponse({ ok: true });
      } catch (error) {
        sendResponse({ ok: false, error: error instanceof Error ? error.message : String(error) });
      }
    })();
    return true;
  }

  if (message.type === "vibe-web-helper:deactivate-page") {
    void (async () => {
      const activePages = await getActivePages();
      delete activePages[message.pageKey];
      await setActivePages(activePages);
      sendResponse({ ok: true });
    })();
    return true;
  }

  if (message.type === "vibe-web-helper:get-page-active") {
    void (async () => {
      const activePages = await getActivePages();
      sendResponse({ active: Boolean(activePages[message.pageKey]) });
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
