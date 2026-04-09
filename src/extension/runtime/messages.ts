export type ExtensionSettings = {
  bridgeUrl: string;
  sendMode: "single" | "page_batch";
  outputRoot: string;
  rememberMappings: boolean;
  projectMappings: Record<string, string>;
};

export const DEFAULT_SETTINGS: ExtensionSettings = {
  bridgeUrl: "http://127.0.0.1:3847",
  sendMode: "single",
  outputRoot: "~/.vibe-web-helper/tasks",
  rememberMappings: true,
  projectMappings: {}
};

export const SETTINGS_STORAGE_KEY = "vibe-web-helper:settings";
