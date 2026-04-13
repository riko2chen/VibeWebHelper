import type { EditItem } from "../../shared/types";
import { t, type Locale } from "../runtime/i18n";
import type { BrowserEditDraft } from "../runtime/types";

type PromptOptions = {
  itemIds?: string[];
};

const summarizeElement = (item: EditItem) => {
  const tag = item.htmlSnippet.match(/^<([a-zA-Z0-9-]+)/)?.[1]?.toLowerCase() ?? "item";
  const text = item.elementText || item.selectors.css[0] || item.itemId;
  return `${tag} · ${text}`;
};

const formatPromptItem = (item: EditItem, index: number, locale: Locale) => [
  `### ${index + 1}. ${summarizeElement(item)}`,
  "",
  t(locale, "prompt.requestedChange"),
  item.instruction,
  "",
  t(locale, "prompt.selectors"),
  ...(item.selectors.css.length > 0 ? item.selectors.css : [t(locale, "common.none")]).map((selector) => `- ${selector}`),
  "",
  t(locale, "prompt.xpath"),
  ...(item.selectors.xpath.length > 0 ? item.selectors.xpath : [t(locale, "common.none")]).map((selector) => `- ${selector}`),
  "",
  t(locale, "prompt.context"),
  item.contextText || t(locale, "common.empty"),
  "",
  t(locale, "prompt.html"),
  "```html",
  item.htmlSnippet || "",
  "```"
].join("\n");

export const buildBrowserEditPrompt = (
  draft: BrowserEditDraft,
  options: PromptOptions & { locale?: Locale } = {}
) => {
  const locale = options.locale ?? "en";
  const requestedIds = new Set(options.itemIds ?? []);
  const items =
    requestedIds.size > 0
      ? draft.items.filter((item) => requestedIds.has(item.itemId))
      : draft.items;

  return [
    t(locale, "prompt.title"),
    "",
    t(locale, "prompt.page"),
    t(locale, "prompt.url", { value: draft.page.url }),
    t(locale, "prompt.pageTitle", { value: draft.page.title }),
    t(locale, "prompt.framework", { value: draft.page.detectedFramework ?? t(locale, "common.none") }),
    "",
    t(locale, "prompt.requests"),
    "",
    ...items.map((item, index) => formatPromptItem(item, index, locale)),
    "",
    t(locale, "prompt.instructions"),
    t(locale, "prompt.instruction1"),
    t(locale, "prompt.instruction2"),
    t(locale, "prompt.instruction3"),
    t(locale, "prompt.instruction4")
  ].join("\n");
};

export const formatDraftAsMarkdown = (draft: BrowserEditDraft, locale: Locale = "en") =>
  buildBrowserEditPrompt(draft, { locale });

export const formatDraftAsJson = (draft: BrowserEditDraft) => JSON.stringify(draft, null, 2);

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const getDraftExportBaseName = (draft: BrowserEditDraft) => {
  const url = new URL(draft.page.url);
  const pageTitle = slugify(draft.page.title || "page");
  const host = slugify(url.hostname);
  const path = slugify(`${url.pathname}${url.search}`);
  return [pageTitle, host, path || "root"].filter(Boolean).join("-");
};
