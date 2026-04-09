import type { EditItem } from "../../shared/types";

export type DraftState = Record<string, EditItem[]>;

export const createEmptyDraftState = (): DraftState => ({});

export const addDraftItem = (state: DraftState, pageKey: string, item: EditItem): DraftState => ({
  ...state,
  [pageKey]: [...(state[pageKey] ?? []), item]
});

export const updateDraftItemInstruction = (
  state: DraftState,
  pageKey: string,
  itemId: string,
  instruction: string
): DraftState => ({
  ...state,
  [pageKey]: (state[pageKey] ?? []).map((item) =>
    item.itemId === itemId ? { ...item, instruction } : item
  )
});

export const removeDraftItem = (state: DraftState, pageKey: string, itemId: string): DraftState => ({
  ...state,
  [pageKey]: (state[pageKey] ?? []).filter((item) => item.itemId !== itemId)
});
