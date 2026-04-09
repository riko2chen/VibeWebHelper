import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY, type ExtensionSettings } from "../runtime/messages";

const root = document.getElementById("app");
if (!root) {
  throw new Error("missing app root");
}

const loadSettings = async (): Promise<ExtensionSettings> =>
  new Promise((resolve) => {
    chrome.storage.local.get(SETTINGS_STORAGE_KEY, (result) => {
      resolve({
        ...DEFAULT_SETTINGS,
        ...(result[SETTINGS_STORAGE_KEY] as Partial<ExtensionSettings> | undefined)
      });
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

const parseMappings = (raw: string) => {
  if (!raw.trim()) {
    return {};
  }
  return JSON.parse(raw) as Record<string, string>;
};

const render = async () => {
  const settings = await loadSettings();

  root.innerHTML = `
    <main class="options-shell">
      <h1>Vibe Web Helper</h1>
      <p>Configure the browser extension and local bridge connection.</p>
      <label>
        <span>Bridge URL</span>
        <input id="bridgeUrl" value="${settings.bridgeUrl}" />
      </label>
      <label>
        <span>Send mode</span>
        <select id="sendMode">
          <option value="single"${settings.sendMode === "single" ? " selected" : ""}>Single send</option>
          <option value="page_batch"${settings.sendMode === "page_batch" ? " selected" : ""}>Page batch send</option>
        </select>
      </label>
      <label>
        <span>Prompt output root</span>
        <input id="outputRoot" value="${settings.outputRoot}" />
      </label>
      <label class="checkbox">
        <input id="rememberMappings" type="checkbox"${settings.rememberMappings ? " checked" : ""} />
        <span>Remember manual project matches</span>
      </label>
      <label>
        <span>Project mappings (JSON)</span>
        <textarea id="projectMappings" rows="10">${JSON.stringify(settings.projectMappings, null, 2)}</textarea>
      </label>
      <button id="saveButton" type="button">Save settings</button>
      <p id="status"></p>
    </main>
  `;

  const bridgeUrl = root.querySelector<HTMLInputElement>("#bridgeUrl");
  const sendMode = root.querySelector<HTMLSelectElement>("#sendMode");
  const outputRoot = root.querySelector<HTMLInputElement>("#outputRoot");
  const rememberMappings = root.querySelector<HTMLInputElement>("#rememberMappings");
  const projectMappings = root.querySelector<HTMLTextAreaElement>("#projectMappings");
  const saveButton = root.querySelector<HTMLButtonElement>("#saveButton");
  const status = root.querySelector<HTMLParagraphElement>("#status");

  if (!bridgeUrl || !sendMode || !outputRoot || !rememberMappings || !projectMappings || !saveButton || !status) {
    throw new Error("missing options controls");
  }

  saveButton.addEventListener("click", async () => {
    try {
      await saveSettings({
        bridgeUrl: bridgeUrl.value.trim(),
        sendMode: sendMode.value as ExtensionSettings["sendMode"],
        outputRoot: outputRoot.value.trim(),
        rememberMappings: rememberMappings.checked,
        projectMappings: parseMappings(projectMappings.value)
      });
      status.textContent = "Settings saved.";
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : String(error);
    }
  });
};

void render();
