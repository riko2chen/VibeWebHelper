export type ExtensionSettings = {
  autoCopyOnCapture: boolean;
  autoOpenSidePanel: boolean;
};

export const DEFAULT_SETTINGS: ExtensionSettings = {
  autoCopyOnCapture: true,
  autoOpenSidePanel: true
};

export const SETTINGS_STORAGE_KEY = "vibe-web-helper:settings";
