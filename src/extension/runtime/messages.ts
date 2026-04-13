export type LanguagePreference = "system" | "zh-CN" | "en";

export type ExtensionSettings = {
  language: LanguagePreference;
};

export const DEFAULT_SETTINGS: ExtensionSettings = {
  language: "system"
};

export const SETTINGS_STORAGE_KEY = "vibe-web-helper:settings";
export const ACTIVE_PAGES_STORAGE_KEY = "vibe-web-helper:active-pages";

export type ActivePagesState = Record<string, boolean>;

export const mergeSettings = (settings?: Partial<ExtensionSettings>): ExtensionSettings => ({
  ...DEFAULT_SETTINGS,
  ...settings
});
