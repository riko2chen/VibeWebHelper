import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY } from "../runtime/messages";
import {
  addBrowserDraftItem,
  BROWSER_DRAFTS_STORAGE_KEY,
  createBrowserDraftState
} from "../runtime/browserDraftStore";
import type { BrowserEditDraftState, BrowserRuntimeMessage, BrowserSiteAccessResult } from "../../shared/browserTypes";
import { getOptionalHostPattern, isDefaultAllowedPage } from "../../shared/siteAccess";

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(SETTINGS_STORAGE_KEY, (result) => {
    if (!result[SETTINGS_STORAGE_KEY]) {
      chrome.storage.local.set({
        [SETTINGS_STORAGE_KEY]: DEFAULT_SETTINGS
      });
    }
  });
});

const getSettings = async () =>
  new Promise<typeof DEFAULT_SETTINGS>((resolve) => {
    chrome.storage.local.get(SETTINGS_STORAGE_KEY, (result) => {
      resolve({
        ...DEFAULT_SETTINGS,
        ...(result[SETTINGS_STORAGE_KEY] as Partial<typeof DEFAULT_SETTINGS> | undefined)
      });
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

const injectTabIfAllowed = async (tab: chrome.tabs.Tab) => {
  if (typeof tab.id !== "number" || !tab.url) {
    return;
  }

  const access = await getSiteAccess(tab.url);
  if (!access.defaultAllowed && !access.hasOptionalAccess) {
    return;
  }

  try {
    await injectTab(tab.id);
  } catch {
    // The content script may already be injected or the page may be unsupported.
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
    void injectTabIfAllowed(tab);
  }
});

chrome.runtime.onMessage.addListener((message: BrowserRuntimeMessage, sender, sendResponse) => {
  if (message.type === "vibe-web-helper:get-site-access") {
    void (async () => {
      sendResponse(await getSiteAccess(message.url));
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

    const settings = await getSettings();
    if (settings.autoOpenSidePanel) {
      await openSidePanelForSender(sender);
    }

    void chrome.runtime.sendMessage({
      type: "vibe-web-helper:drafts-changed",
      pageKey: message.page.url
    } satisfies BrowserRuntimeMessage);

    sendResponse({ ok: true });
  })();

  return true;
});
