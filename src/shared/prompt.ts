import type { EditItem, ProjectMatch, TaskPacket } from "./types";

const formatItem = (item: EditItem, index: number) => {
  const cssLines = item.selectors.css.length > 0 ? item.selectors.css : ["(none)"];
  const xpathLines = item.selectors.xpath.length > 0 ? item.selectors.xpath : ["(none)"];

  return [
    `### Item ${index + 1}`,
    `- Element text: ${item.elementText || "(empty)"}`,
    "- Selector candidates:",
    ...cssLines.map((selector) => `  - ${selector}`),
    "- XPath candidates:",
    ...xpathLines.map((selector) => `  - ${selector}`),
    "- HTML snippet:",
    `  - ${item.htmlSnippet || "(empty)"}`,
    "- Nearby context:",
    `  - ${item.contextText || "(empty)"}`,
    "- Requested change:",
    `  - ${item.instruction}`
  ].join("\n");
};

const formatProjectMatch = (projectMatch: ProjectMatch) => [
  `- Project match: ${projectMatch.projectRoot ?? "unmatched"}`,
  `- Match status: ${projectMatch.status}`,
  `- Match confidence: ${projectMatch.confidence}`,
  `- Match reason: ${projectMatch.reason}`,
  `- Framework hints: ${projectMatch.frameworkHints.join(", ") || "(none)"}`
].join("\n");

export const buildTaskPrompt = (task: TaskPacket) => {
  const heading =
    task.mode === "single"
      ? "Update the targeted UI based on the following browser capture."
      : "Update the current page based on the following UI edit requests collected from the browser.";

  return [
    "# Task",
    "",
    heading,
    "",
    "## Page Context",
    `- URL: ${task.page.url}`,
    `- Title: ${task.page.title}`,
    `- Detected framework: ${task.page.detectedFramework ?? "(unknown)"}`,
    formatProjectMatch(task.projectMatch),
    "",
    "## Edit Requests",
    "",
    ...task.items.map((item, index) => formatItem(item, index)),
    "",
    "## Instructions For The Coding Agent",
    "- Find the most likely source files for the targeted UI.",
    "- Prefer component-level fixes when multiple edits point to the same shared component.",
    "- Preserve existing design system conventions unless the requested change clearly requires deviation.",
    "- If project mapping is uncertain, say so explicitly before editing.",
    "- Summarize the files changed and why."
  ].join("\n");
};
