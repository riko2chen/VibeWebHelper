import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY } from "../runtime/messages";

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(SETTINGS_STORAGE_KEY, (result) => {
    if (!result[SETTINGS_STORAGE_KEY]) {
      chrome.storage.local.set({
        [SETTINGS_STORAGE_KEY]: DEFAULT_SETTINGS
      });
    }
  });
});
