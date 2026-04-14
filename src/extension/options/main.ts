import { getBrowserLanguage, getEffectiveLocale, t } from "../runtime/i18n";
import { SETTINGS_STORAGE_KEY, mergeSettings, type ExtensionSettings } from "../runtime/messages";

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

const renderOption = (value: string, label: string, selected: boolean) =>
  `<option value="${value}"${selected ? " selected" : ""}>${label}</option>`;

const render = async () => {
  const settings = await loadSettings();
  const locale = getEffectiveLocale(settings.language, getBrowserLanguage());

  root.innerHTML = `
    <main class="options-shell">
      <h1>${t(locale, "settings.title")}</h1>

      <section>
        <label>
          <span>${t(locale, "settings.language")}</span>
          <select id="language">
            ${renderOption("system", t(locale, "settings.language.system"), settings.language === "system")}
            ${renderOption("zh-CN", t(locale, "settings.language.zh-CN"), settings.language === "zh-CN")}
            ${renderOption("zh-TW", t(locale, "settings.language.zh-TW"), settings.language === "zh-TW")}
            ${renderOption("en", t(locale, "settings.language.en"), settings.language === "en")}
            ${renderOption("ja", t(locale, "settings.language.ja"), settings.language === "ja")}
            ${renderOption("ko", t(locale, "settings.language.ko"), settings.language === "ko")}
            ${renderOption("th", t(locale, "settings.language.th"), settings.language === "th")}
            ${renderOption("it", t(locale, "settings.language.it"), settings.language === "it")}
          </select>
        </label>
      </section>

      <div class="actions">
        <button id="saveButton" type="button">${t(locale, "settings.save")}</button>
      </div>
      <p id="status"></p>
    </main>
  `;

  const language = root.querySelector<HTMLSelectElement>("#language");
  const saveButton = root.querySelector<HTMLButtonElement>("#saveButton");
  const status = root.querySelector<HTMLParagraphElement>("#status");

  if (!language || !saveButton || !status) {
    throw new Error("missing options controls");
  }

  saveButton.addEventListener("click", async () => {
    try {
      await saveSettings({
        language: language.value as ExtensionSettings["language"]
      });
      status.textContent = t(getEffectiveLocale(language.value as ExtensionSettings["language"], getBrowserLanguage()), "settings.saved");
      await render();
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : String(error);
    }
  });
};

void render();
