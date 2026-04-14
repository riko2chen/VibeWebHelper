import { getPageDraftKey } from "./pageKey";
import type { BrowserEditDraftState } from "./types";
import type { EditItem, PageContext } from "../../shared/types";

export const BROWSER_DRAFTS_STORAGE_KEY = "vibe-web-helper:browser-drafts";

export const createBrowserDraftState = (): BrowserEditDraftState => ({});

export const addBrowserDraftItem = (
  state: BrowserEditDraftState,
  page: PageContext,
  item: EditItem,
  updatedAt: string
): BrowserEditDraftState => {
  const pageKey = getPageDraftKey(page.url);
  const previous = state[pageKey];
  const existingItems = previous?.items ?? [];

  // Upsert: if an item with the same itemId exists, update it in place
  const existingIndex = existingItems.findIndex((i) => i.itemId === item.itemId);
  const items =
    existingIndex >= 0
      ? existingItems.map((i) => (i.itemId === item.itemId ? item : i))
      : [...existingItems, item];

  return {
    ...state,
    [pageKey]: {
      pageKey,
      page,
      items,
      updatedAt
    }
  };
};

export const removeBrowserDraftItem = (
  state: BrowserEditDraftState,
  pageKey: string,
  itemId: string,
  updatedAt: string
): BrowserEditDraftState => {
  const previous = state[pageKey];
  if (!previous) {
    return state;
  }

  return {
    ...state,
    [pageKey]: {
      ...previous,
      items: previous.items.filter((item) => item.itemId !== itemId),
      updatedAt
    }
  };
};

export const updateBrowserDraftItem = (
  state: BrowserEditDraftState,
  pageKey: string,
  itemId: string,
  instruction: string,
  updatedAt: string
): BrowserEditDraftState => {
  const previous = state[pageKey];
  if (!previous) {
    return state;
  }

  return {
    ...state,
    [pageKey]: {
      ...previous,
      items: previous.items.map((item) =>
        item.itemId === itemId ? { ...item, instruction } : item
      ),
      updatedAt
    }
  };
};

export const clearBrowserDraft = (
  state: BrowserEditDraftState,
  pageKey: string
): BrowserEditDraftState => {
  const next = { ...state };
  delete next[pageKey];
  return next;
};
