export type ExtensionSettings = {
  enabled: boolean;
  autoCopyOnCapture: boolean;
  autoOpenSidePanel: boolean;
};

export const DEFAULT_SETTINGS: ExtensionSettings = {
  enabled: false,
  autoCopyOnCapture: true,
  autoOpenSidePanel: true
};

export const SETTINGS_STORAGE_KEY = "vibe-web-helper:settings";

export const mergeSettings = (settings?: Partial<ExtensionSettings>): ExtensionSettings => ({
  ...DEFAULT_SETTINGS,
  ...settings
});
