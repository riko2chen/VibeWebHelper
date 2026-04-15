export const iconSizes = [16, 32, 48, 128];

export const createManifest = (version) => ({
  manifest_version: 3,
  name: "Vibe Web Helper",
  version,
  description: "Shift-click page elements, collect edit requests, and generate local AI prompts.",
  permissions: ["storage", "sidePanel", "tabs", "clipboardWrite", "scripting"],
  host_permissions: [
    "http://127.0.0.1/*",
    "https://127.0.0.1/*",
    "http://localhost/*",
    "https://localhost/*"
  ],
  optional_host_permissions: ["http://*/*", "https://*/*"],
  icons: {
    16: "icons/icon-16.png",
    32: "icons/icon-32.png",
    48: "icons/icon-48.png",
    128: "icons/icon-128.png"
  },
  action: {
    default_title: "Vibe Web Helper",
    default_icon: {
      16: "icons/icon-16.png",
      32: "icons/icon-32.png"
    }
  },
  side_panel: {
    default_path: "sidepanel.html"
  },
  background: {
    service_worker: "background.js"
  },
  content_scripts: [
    {
      matches: [
        "http://127.0.0.1/*",
        "https://127.0.0.1/*",
        "http://localhost/*",
        "https://localhost/*"
      ],
      js: ["content.js"],
      run_at: "document_idle"
    }
  ]
});
