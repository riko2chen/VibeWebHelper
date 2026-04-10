import type { EditItem, PageContext } from "./types";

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

export type BrowserRuntimeMessage = BrowserCaptureMessage | BrowserDraftsChangedMessage;
