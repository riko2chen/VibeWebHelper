import { getPageDraftKey } from "../../shared/pageKey";
import type { BrowserEditDraftState } from "../../shared/browserTypes";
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

  return {
    ...state,
    [pageKey]: {
      pageKey,
      page,
      items: [...(previous?.items ?? []), item],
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
