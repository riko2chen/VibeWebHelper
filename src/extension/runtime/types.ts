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

export type BrowserActivateTabMessage = {
  type: "vibe-web-helper:activate-tab";
  tabId: number;
};

export type BrowserDeactivateTabMessage = {
  type: "vibe-web-helper:deactivate-tab";
  tabId: number;
};

export type BrowserIsTabActiveMessage = {
  type: "vibe-web-helper:is-tab-active";
  tabId: number;
};

export type BrowserSetCaptureMessage = {
  type: "vibe-web-helper:set-capture";
  enabled: boolean;
};

export type BrowserPanelStateMessage = {
  type: "vibe-web-helper:panel-state";
  open: boolean;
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
  | BrowserActivateTabMessage
  | BrowserDeactivateTabMessage
  | BrowserIsTabActiveMessage
  | BrowserSetCaptureMessage
  | BrowserPanelStateMessage;
