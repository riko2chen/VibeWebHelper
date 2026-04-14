export type LanguagePreference =
  | "system"
  | "zh-CN"
  | "zh-TW"
  | "en"
  | "ja"
  | "ko"
  | "th"
  | "it";

export type ExtensionSettings = {
  language: LanguagePreference;
};

export const DEFAULT_SETTINGS: ExtensionSettings = {
  language: "system"
};

export const SETTINGS_STORAGE_KEY = "vibe-web-helper:settings";
export const ACTIVE_TABS_STORAGE_KEY = "vibe-web-helper:active-tabs";

export type ActiveTabsState = Record<string, boolean>; // key is tabId as string

export const mergeSettings = (settings?: Partial<ExtensionSettings>): ExtensionSettings => ({
  ...DEFAULT_SETTINGS,
  ...settings
});
