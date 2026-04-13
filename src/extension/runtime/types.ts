import type { EditItem, PageContext } from "../../shared/types";

export type BrowserEditDraft = {
  pageKey: string;
  page: PageContext;
  items: EditItem[];
  updatedAt: string;
};

export type BrowserEditDraftState = Record<string, BrowserEditDraft>;

export type BrowserCaptureMessage = {
  type: "vibe-web-helper:capture-item";
  page: PageContext;
  item: EditItem;
  copiedPrompt: string;
};

export type BrowserDraftsChangedMessage = {
  type: "vibe-web-helper:drafts-changed";
  pageKey: string;
};

export type BrowserRequestSiteAccessMessage = {
  type: "vibe-web-helper:inject-current-tab";
  tabId: number;
  url: string;
};

export type BrowserGetSiteAccessMessage = {
  type: "vibe-web-helper:get-site-access";
  url: string;
};

export type BrowserActivatePageMessage = {
  type: "vibe-web-helper:activate-page";
  pageKey: string;
  tabId: number;
};

export type BrowserDeactivatePageMessage = {
  type: "vibe-web-helper:deactivate-page";
  pageKey: string;
};

export type BrowserGetPageActiveMessage = {
  type: "vibe-web-helper:get-page-active";
  pageKey: string;
};

export type BrowserSiteAccessResult = {
  ok: boolean;
  defaultAllowed: boolean;
  hasOptionalAccess: boolean;
  error?: string;
};

export type BrowserRuntimeMessage =
  | BrowserCaptureMessage
  | BrowserDraftsChangedMessage
  | BrowserRequestSiteAccessMessage
  | BrowserGetSiteAccessMessage
  | BrowserActivatePageMessage
  | BrowserDeactivatePageMessage
  | BrowserGetPageActiveMessage;
