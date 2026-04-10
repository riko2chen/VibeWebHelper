import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY, mergeSettings, type ExtensionSettings } from "../runtime/messages";

const root = document.getElementById("app");
if (!root) {
  throw new Error("missing app root");
}

const loadSettings = async (): Promise<ExtensionSettings> =>
  new Promise((resolve) => {
    chrome.storage.local.get(SETTINGS_STORAGE_KEY, (result) => {
      resolve(mergeSettings(result[SETTINGS_STORAGE_KEY] as Partial<ExtensionSettings> | undefined));
    });
  });

const saveSettings = async (settings: ExtensionSettings) =>
  new Promise<void>((resolve) => {
    chrome.storage.local.set(
      {
        [SETTINGS_STORAGE_KEY]: settings
      },
      () => resolve()
    );
  });

const render = async () => {
  const settings = await loadSettings();

  root.innerHTML = `
    <main class="options-shell">
      <h1>Vibe Web Helper</h1>
      <p>Configure the browser-only capture workflow.</p>
      <label class="checkbox">
        <input id="enabled" type="checkbox"${settings.enabled ? " checked" : ""} />
        <span>Enable Shift+Click capture</span>
      </label>
      <label class="checkbox">
        <input id="autoCopyOnCapture" type="checkbox"${settings.autoCopyOnCapture ? " checked" : ""} />
        <span>Copy the single-item prompt after each capture</span>
      </label>
      <label class="checkbox">
        <input id="autoOpenSidePanel" type="checkbox"${settings.autoOpenSidePanel ? " checked" : ""} />
        <span>Open the side panel after capturing an edit</span>
      </label>
      <button id="saveButton" type="button">Save settings</button>
      <p id="status"></p>
    </main>
  `;

  const enabled = root.querySelector<HTMLInputElement>("#enabled");
  const autoCopyOnCapture = root.querySelector<HTMLInputElement>("#autoCopyOnCapture");
  const autoOpenSidePanel = root.querySelector<HTMLInputElement>("#autoOpenSidePanel");
  const saveButton = root.querySelector<HTMLButtonElement>("#saveButton");
  const status = root.querySelector<HTMLParagraphElement>("#status");

  if (!enabled || !autoCopyOnCapture || !autoOpenSidePanel || !saveButton || !status) {
    throw new Error("missing options controls");
  }

  saveButton.addEventListener("click", async () => {
    try {
      await saveSettings({
        enabled: enabled.checked,
        autoCopyOnCapture: autoCopyOnCapture.checked,
        autoOpenSidePanel: autoOpenSidePanel.checked
      });
      status.textContent = "Settings saved.";
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : String(error);
    }
  });
};

void render();
