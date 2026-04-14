import { t, type Locale } from "../runtime/i18n";
import type { BrowserEditDraft } from "../runtime/types";
import type { ExtensionSettings } from "../runtime/messages";

export const esc = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const getPageLabel = (url?: string) => {
  if (!url) {
    return "";
  }

  try {
    return new URL(url).host;
  } catch {
    return url;
  }
};

const langOptions = (locale: Locale, current: string) =>
  [
    { value: "system", label: t(locale, "settings.language.system") },
    { value: "zh-CN", label: t(locale, "settings.language.zh-CN") },
    { value: "zh-TW", label: t(locale, "settings.language.zh-TW") },
    { value: "en", label: t(locale, "settings.language.en") },
    { value: "ja", label: t(locale, "settings.language.ja") },
    { value: "ko", label: t(locale, "settings.language.ko") },
    { value: "th", label: t(locale, "settings.language.th") },
    { value: "it", label: t(locale, "settings.language.it") }
  ]
    .map((o) => `<option value="${o.value}"${o.value === current ? " selected" : ""}>${o.label}</option>`)
    .join("");

/* ── Inactive: centered welcome ──────── */

export const renderInactiveMarkup = (locale: Locale, settings: ExtensionSettings, url?: string) => `
  <div class="inactive">
    <div class="topbar">
      <div class="topbar__status">
        <span class="topbar__page">${esc(getPageLabel(url))}</span>
      </div>
      <div class="topbar__actions">
        <select class="lang-select" id="langSelect" title="${t(locale, "settings.language")}">${langOptions(locale, settings.language)}</select>
      </div>
    </div>
    <div class="inactive__body">
      <div class="inactive__icon"></div>
      <p class="inactive__label">${t(locale, "panel.inactive")}</p>
      ${url ? `<p class="inactive__url">${esc(url)}</p>` : ""}
      <button class="cta" id="activateToggle" type="button">${t(locale, "panel.activate")}</button>
    </div>
  </div>
`;

/* ── Active: workspace ───────────────── */

const gearSvg = `<svg width="16" height="16" viewBox="0 0 15 15" fill="none"><path d="M7.07.65c.2-1 1.66-1 1.86 0l.2.98a.93.93 0 0 0 1.26.6l.9-.44c.87-.42 1.83.54 1.4 1.4l-.43.9a.93.93 0 0 0 .6 1.27l.97.19c1 .2 1 1.66 0 1.86l-.98.2a.93.93 0 0 0-.6 1.26l.44.9c.42.87-.54 1.83-1.4 1.4l-.9-.43a.93.93 0 0 0-1.27.6l-.19.97c-.2 1-1.66 1-1.86 0l-.2-.98a.93.93 0 0 0-1.26-.6l-.9.44c-.87.42-1.83-.54-1.4-1.4l.43-.9a.93.93 0 0 0-.6-1.27l-.97-.19c-1-.2-1-1.66 0-1.86l.98-.2a.93.93 0 0 0 .6-1.26l-.44-.9c-.42-.87.54-1.83 1.4-1.4l.9.43a.93.93 0 0 0 1.27-.6l.19-.97ZM8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" fill="currentColor" fill-rule="evenodd"/></svg>`;

const renderTopbar = (locale: Locale, settings: ExtensionSettings, url?: string) => `
  <div class="topbar">
    <div class="topbar__status">
      <span class="topbar__page">${esc(getPageLabel(url))}</span>
    </div>
    <div class="topbar__actions">
      <select class="lang-select" id="langSelect" title="${t(locale, "settings.language")}">${langOptions(locale, settings.language)}</select>
    </div>
  </div>
`;

const renderItemList = (draft: BrowserEditDraft, locale: Locale) => `
  <div class="item-list">
    ${draft.items
      .map(
        (item, index) => `
      <div class="item" data-item-id="${esc(item.itemId)}">
        <div class="item__head">
          <span class="item__num">${index + 1}</span>
          <span class="item__el">${esc(item.elementText || item.selectors.css[0] || t(locale, "panel.elementFallback"))}</span>
          <div class="item__head-actions">
            <button class="item__copy-btn" data-action="copy-one" type="button">${t(locale, "panel.copyItem")}</button>
            <button class="item__rm-btn" data-action="remove" type="button">&times;</button>
          </div>
        </div>
        <textarea data-action="instruction" rows="2" placeholder="${t(locale, "dialog.placeholder")}">${esc(item.instruction)}</textarea>
        <details>
          <summary>${t(locale, "panel.locatorContext")}</summary>
          <div class="locator">
            <p><span>${t(locale, "panel.locatorCss")}</span>${esc(item.selectors.css.join("\n") || t(locale, "common.none"))}</p>
            <p><span>${t(locale, "panel.locatorXpath")}</span>${esc(item.selectors.xpath.join("\n") || t(locale, "common.none"))}</p>
            <pre>${esc(item.htmlSnippet)}</pre>
          </div>
        </details>
      </div>
    `
      )
      .join("")}
  </div>
`;

const renderEmptyList = (locale: Locale) => `
  <div class="item-list">
    <div class="item-list__empty">
      <p>${t(locale, "panel.empty.noDraft")}</p>
      <p>${t(locale, "panel.empty.hint")}</p>
    </div>
  </div>
`;

const renderToolbar = (locale: Locale, hasItems: boolean) =>
  hasItems
    ? `
  <div class="toolbar">
    <button class="toolbar__primary" id="copyAll" type="button">${t(locale, "panel.copyPage")}</button>
    <button class="toolbar__secondary" id="exportMarkdown" type="button">${t(locale, "panel.exportMarkdown")}</button>
    <button class="toolbar__secondary" id="exportJson" type="button">${t(locale, "panel.exportJson")}</button>
    <button class="toolbar__danger" id="clearPage" type="button">${t(locale, "panel.clearPage")}</button>
  </div>
`
    : "";

const renderWorkspaceToggle = (locale: Locale) => `
  <div class="workspace-toggle-wrap">
    <button class="workspace-toggle workspace-toggle--on" id="activateToggle" type="button">
      ${t(locale, "panel.deactivate")}
    </button>
  </div>
`;

export const renderWorkspaceMarkup = (
  draft: BrowserEditDraft | null,
  locale: Locale,
  settings: ExtensionSettings
) => {
  const hasItems = Boolean(draft && draft.items.length > 0);
  return `
    <div class="workspace">
      ${renderTopbar(locale, settings, draft?.page.url)}
      ${hasItems ? renderItemList(draft!, locale) : renderEmptyList(locale)}
      ${renderToolbar(locale, hasItems)}
      ${renderWorkspaceToggle(locale)}
      <p id="status" class="status-bar" aria-live="polite"></p>
    </div>
  `;
};

/* ── Access request ──────────────────── */

export const renderAccessMarkup = (
  url: string | undefined,
  locale: Locale
) => `
  <div class="access">
    <p class="access__label">${t(locale, "panel.access.localOnly")}</p>
    ${url ? `<p class="access__url">${esc(url)}</p>` : ""}
    <button class="cta" id="enableSite" type="button">${t(locale, "panel.access.button")}</button>
    <p id="status" class="access__status"></p>
  </div>
`;
