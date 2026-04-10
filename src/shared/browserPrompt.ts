import type { BrowserEditDraft } from "./browserTypes";
import type { EditItem } from "./types";

type PromptOptions = {
  itemIds?: string[];
};

const summarizeElement = (item: EditItem) => {
  const tag = item.htmlSnippet.match(/^<([a-zA-Z0-9-]+)/)?.[1]?.toLowerCase() ?? "element";
  const text = item.elementText || item.selectors.css[0] || item.itemId;
  return `${tag} · ${text}`;
};

const formatItem = (item: EditItem, index: number) => [
  `### ${index + 1}. ${summarizeElement(item)}`,
  "",
  "Requested change:",
  item.instruction,
  "",
  "Selector candidates:",
  ...(item.selectors.css.length > 0 ? item.selectors.css : ["(none)"]).map((selector) => `- ${selector}`),
  "",
  "XPath candidates:",
  ...(item.selectors.xpath.length > 0 ? item.selectors.xpath : ["(none)"]).map((selector) => `- ${selector}`),
  "",
  "Nearby context:",
  item.contextText || "(empty)",
  "",
  "HTML snippet:",
  "```html",
  item.htmlSnippet || "",
  "```"
].join("\n");

export const buildBrowserEditPrompt = (draft: BrowserEditDraft, options: PromptOptions = {}) => {
  const requestedIds = new Set(options.itemIds ?? []);
  const items =
    requestedIds.size > 0
      ? draft.items.filter((item) => requestedIds.has(item.itemId))
      : draft.items;

  return [
    "# Browser UI Edit Request",
    "",
    "## Page",
    `URL: ${draft.page.url}`,
    `Title: ${draft.page.title}`,
    `Framework hint: ${draft.page.detectedFramework ?? "(unknown)"}`,
    "",
    "## Edit Requests",
    "",
    ...items.map(formatItem),
    "",
    "## Instructions",
    "Find the likely source code for these UI elements and implement the requested changes.",
    "Prefer shared component changes when multiple requests point to the same component.",
    "Preserve the existing project style and design system unless the request explicitly asks for a change.",
    "Summarize which files changed and why."
  ].join("\n");
};
