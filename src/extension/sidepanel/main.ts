import {
  BROWSER_DRAFTS_STORAGE_KEY,
  clearBrowserDraft,
  removeBrowserDraftItem,
  updateBrowserDraftItem
} from "../runtime/browserDraftStore";
import { buildBrowserEditPrompt } from "../../shared/browserPrompt";
import type {
  BrowserEditDraft,
  BrowserEditDraftState,
  BrowserRuntimeMessage,
  BrowserSiteAccessResult
} from "../../shared/browserTypes";
import { getPageDraftKey } from "../../shared/pageKey";
import { getOptionalHostPattern, isDefaultAllowedPage } from "../../shared/siteAccess";

const app = document.getElementById("app");
if (!app) {
  throw new Error("Missing side panel root");
}

const getActiveTab = async () => {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });
  return tab;
};

const getDrafts = async () =>
  new Promise<BrowserEditDraftState>((resolve) => {
    chrome.storage.local.get(BROWSER_DRAFTS_STORAGE_KEY, (result) => {
      resolve((result[BROWSER_DRAFTS_STORAGE_KEY] as BrowserEditDraftState | undefined) ?? {});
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

const copyPrompt = async (draft: BrowserEditDraft, itemIds?: string[]) => {
  const prompt = buildBrowserEditPrompt(draft, { itemIds });
  await navigator.clipboard.writeText(prompt);
};

const escapeText = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const renderEmpty = (message: string) => {
  app.innerHTML = `
    <main class="panel">
      <header class="panel__header">
        <p class="eyebrow">Vibe Web Helper</p>
        <h1>Browser edit drafts</h1>
      </header>
      <section class="empty">
        <p>${escapeText(message)}</p>
        <p class="hint">Hold Shift and click an element on the page, then describe the change.</p>
      </section>
    </main>
  `;
};

const getSiteAccess = async (url: string) =>
  chrome.runtime.sendMessage({
    type: "vibe-web-helper:get-site-access",
    url
  } satisfies BrowserRuntimeMessage) as Promise<BrowserSiteAccessResult>;

const renderAccessRequest = (tab: chrome.tabs.Tab) => {
  app.innerHTML = `
    <main class="panel">
      <header class="panel__header">
        <p class="eyebrow">Vibe Web Helper</p>
        <h1>Enable this site</h1>
        <p class="url">${escapeText(tab.url ?? "")}</p>
      </header>
      <section class="empty">
        <p>This extension runs automatically on localhost and 127.0.0.1 only.</p>
        <p class="hint">Grant access to this site if you want to capture UI edit requests here.</p>
        <button class="button button--primary" id="enableSite" type="button">Enable on this site</button>
        <p id="status" class="status"></p>
      </section>
    </main>
  `;

  const status = app.querySelector<HTMLParagraphElement>("#status");
  app.querySelector("#enableSite")?.addEventListener("click", async () => {
    if (!tab.id || !tab.url) {
      return;
    }

    const granted = await chrome.permissions.request({
      origins: [getOptionalHostPattern(tab.url)]
    });
    if (!granted) {
      if (status) {
        status.textContent = "Site access was not granted.";
      }
      return;
    }

    const result = (await chrome.runtime.sendMessage({
      type: "vibe-web-helper:inject-current-tab",
      tabId: tab.id,
      url: tab.url
    } satisfies BrowserRuntimeMessage)) as BrowserSiteAccessResult;

    if (status) {
      status.textContent = result.ok
        ? "Site enabled. Hold Shift and click an element on the page."
        : result.error ?? "Site access was not granted.";
    }
  });
};

const renderDraft = async (draft: BrowserEditDraft, drafts: BrowserEditDraftState) => {
  app.innerHTML = `
    <main class="panel">
      <header class="panel__header">
        <p class="eyebrow">Vibe Web Helper</p>
        <h1>${escapeText(draft.page.title || "Current page")}</h1>
        <p class="url">${escapeText(draft.page.url)}</p>
      </header>

      <section class="toolbar">
        <button class="button button--primary" id="copyAll" type="button">Copy page prompt</button>
        <button class="button" id="clearPage" type="button">Clear page</button>
      </section>

      <section class="items">
        ${draft.items
          .map(
            (item, index) => `
              <article class="item" data-item-id="${escapeText(item.itemId)}">
                <div class="item__topline">
                  <strong>${index + 1}. ${escapeText(item.elementText || item.selectors.css[0] || "Selected element")}</strong>
                  <button class="link-button" data-action="copy-one" type="button">Copy</button>
                </div>
                <textarea data-action="instruction" rows="4">${escapeText(item.instruction)}</textarea>
                <details>
                  <summary>Locator context</summary>
                  <div class="locator">
                    <p><span>CSS</span>${escapeText(item.selectors.css.join("\n") || "(none)")}</p>
                    <p><span>XPath</span>${escapeText(item.selectors.xpath.join("\n") || "(none)")}</p>
                    <pre>${escapeText(item.htmlSnippet)}</pre>
                  </div>
                </details>
                <button class="danger" data-action="remove" type="button">Remove</button>
              </article>
            `
          )
          .join("")}
      </section>

      <p id="status" class="status"></p>
    </main>
  `;

  const status = app.querySelector<HTMLParagraphElement>("#status");
  const setStatus = (message: string) => {
    if (status) {
      status.textContent = message;
    }
  };

  app.querySelector("#copyAll")?.addEventListener("click", async () => {
    await copyPrompt(draft);
    setStatus("Copied page prompt.");
  });

  app.querySelector("#clearPage")?.addEventListener("click", async () => {
    await setDrafts(clearBrowserDraft(drafts, draft.pageKey));
    setStatus("Cleared page draft.");
    await render();
  });

  app.querySelectorAll<HTMLElement>(".item").forEach((element) => {
    const itemId = element.dataset.itemId;
    if (!itemId) {
      return;
    }

    element.querySelector("[data-action='copy-one']")?.addEventListener("click", async () => {
      await copyPrompt(draft, [itemId]);
      setStatus("Copied item prompt.");
    });

    element.querySelector("[data-action='remove']")?.addEventListener("click", async () => {
      await setDrafts(removeBrowserDraftItem(drafts, draft.pageKey, itemId, new Date().toISOString()));
      await render();
    });

    element.querySelector<HTMLTextAreaElement>("[data-action='instruction']")?.addEventListener("change", async (event) => {
      const textarea = event.currentTarget;
      await setDrafts(
        updateBrowserDraftItem(drafts, draft.pageKey, itemId, textarea.value, new Date().toISOString())
      );
      setStatus("Updated request.");
    });
  });
};

const render = async () => {
  const tab = await getActiveTab();
  if (!tab.url) {
    renderEmpty("No active page.");
    return;
  }

  if (!isDefaultAllowedPage(tab.url)) {
    const access = await getSiteAccess(tab.url);
    if (!access.hasOptionalAccess) {
      renderAccessRequest(tab);
      return;
    }
  }

  const pageKey = getPageDraftKey(tab.url);
  const drafts = await getDrafts();
  const draft = drafts[pageKey];
  if (!draft || draft.items.length === 0) {
    renderEmpty("No captured edits for this page yet.");
    return;
  }

  await renderDraft(draft, drafts);
};

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "local" && changes[BROWSER_DRAFTS_STORAGE_KEY]) {
    void render();
  }
});

chrome.runtime.onMessage.addListener((message: BrowserRuntimeMessage) => {
  if (message.type === "vibe-web-helper:drafts-changed") {
    void render();
  }
});

chrome.tabs.onActivated.addListener(() => {
  void render();
});

chrome.tabs.onUpdated.addListener((_tabId, info) => {
  if (info.status === "complete") {
    void render();
  }
});

void render();
