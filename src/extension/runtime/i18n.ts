import type { LanguagePreference } from "./messages";

export type Locale = "en" | "zh-CN";

const messages = {
  en: {
    "app.name": "Vibe Web Helper",
    "settings.title": "Settings",
    "settings.language": "Language",
    "settings.language.system": "Follow system",
    "settings.language.zh-CN": "简体中文",
    "settings.language.en": "English",
    "settings.save": "Save",
    "settings.saved": "Saved.",
    "panel.activate": "Start selecting on page",
    "panel.deactivate": "Pause",
    "panel.captureOn": "ON",
    "panel.captureOff": "OFF",
    "panel.inactive": "Ready to pick things you want to change",
    "panel.copyPage": "Copy all changes",
    "panel.exportMarkdown": "Download text",
    "panel.exportJson": "Download data",
    "panel.clearPage": "Clear list",
    "panel.copyItem": "Copy this",
    "panel.request": "#{count}",
    "panel.locatorContext": "More details",
    "panel.locatorCss": "How to find it (CSS)",
    "panel.locatorXpath": "How to find it (XPath)",
    "panel.removeRequest": "Remove",
    "panel.elementFallback": "Selected item",
    "panel.empty.noDraft": "Nothing saved for this page yet.",
    "panel.empty.hint": "Hold Shift and click what you want to change.",
    "panel.noPage": "Open a page to get started.",
    "panel.status.copiedPage": "Copied. You can paste it into AI now.",
    "panel.status.exportedMarkdown": "Text file downloaded.",
    "panel.status.exportedJson": "Data file downloaded.",
    "panel.status.cleared": "List cleared.",
    "panel.status.copiedItem": "Copied.",
    "panel.status.updated": "Saved your changes.",
    "panel.access.localOnly": "Allow access before using this site.",
    "panel.access.button": "Allow this site",
    "panel.access.denied": "Permission not granted.",
    "panel.access.enabled": "This site is ready.",
    "dialog.placeholder": "Describe what you want to change",
    "dialog.cancel": "Cancel",
    "dialog.save": "Save",
    "dialog.empty": "Write what you want to change first.",
    "content.toastCopied": "Copied. You can send it to AI now.",
    "content.toastCaptured": "Saved to the list.",
    "content.toastDragMode": "Drag mode on. Drag the element to move it.",
    "editor.dragMode": "Drag mode",
    "editor.width": "W",
    "editor.height": "H",
    "editor.fontSize": "Size",
    "editor.fontWeight": "Weight",
    "editor.fontColor": "Color",
    "prompt.title": "# Changes to make on this page",
    "prompt.page": "## Page details",
    "prompt.url": "Page link: {value}",
    "prompt.pageTitle": "Page name: {value}",
    "prompt.framework": "Page tech, if detected: {value}",
    "prompt.requests": "## What to change",
    "prompt.requestedChange": "Change needed:",
    "prompt.selectors": "How to find it (CSS):",
    "prompt.xpath": "How to find it (XPath):",
    "prompt.context": "Nearby text:",
    "prompt.html": "Snippet from the page:",
    "prompt.instructions": "## Notes for the AI",
    "prompt.instruction1": "Use the notes below to find the right code and make the requested changes.",
    "prompt.instruction2": "If several requests point to the same reusable part, update that shared part when it makes sense.",
    "prompt.instruction3": "Keep the current look and writing style unless the request asks for a bigger change.",
    "prompt.instruction4": "At the end, briefly list what you changed and why.",
    "common.none": "None",
    "common.empty": "Empty"
  },
  "zh-CN": {
    "app.name": "Vibe Web Helper",
    "settings.title": "设置",
    "settings.language": "语言",
    "settings.language.system": "跟随系统",
    "settings.language.zh-CN": "简体中文",
    "settings.language.en": "English",
    "settings.save": "保存",
    "settings.saved": "已保存。",
    "panel.activate": "开始在页面上选择",
    "panel.deactivate": "暂停",
    "panel.captureOn": "ON",
    "panel.captureOff": "OFF",
    "panel.inactive": "准备开始选择你想修改的内容",
    "panel.copyPage": "复制全部修改内容",
    "panel.exportMarkdown": "下载文本",
    "panel.exportJson": "下载数据",
    "panel.clearPage": "清空列表",
    "panel.copyItem": "复制这一条",
    "panel.request": "#{count}",
    "panel.locatorContext": "更多信息",
    "panel.locatorCss": "如何找到它（CSS）",
    "panel.locatorXpath": "如何找到它（XPath）",
    "panel.removeRequest": "删除",
    "panel.elementFallback": "已选择的内容",
    "panel.empty.noDraft": "这个页面里还没有保存的修改。",
    "panel.empty.hint": "按住 Shift，再点击你想修改的内容。",
    "panel.noPage": "先打开一个页面再开始。",
    "panel.status.copiedPage": "已复制，现在可以发给 AI。",
    "panel.status.exportedMarkdown": "文本文件已下载。",
    "panel.status.exportedJson": "数据文件已下载。",
    "panel.status.cleared": "列表已清空。",
    "panel.status.copiedItem": "已复制。",
    "panel.status.updated": "修改已保存。",
    "panel.access.localOnly": "允许后，才可以在这个网站上使用。",
    "panel.access.button": "允许此站点",
    "panel.access.denied": "没有获得权限。",
    "panel.access.enabled": "这个网站已经可以使用。",
    "dialog.placeholder": "直接写下你想怎么改",
    "dialog.cancel": "取消",
    "dialog.save": "保存",
    "dialog.empty": "先写下你想改什么。",
    "content.toastCopied": "已复制，现在可以发给 AI。",
    "content.toastCaptured": "已保存到列表。",
    "content.toastDragMode": "拖拽模式已开启，拖动元素来移动它。",
    "editor.dragMode": "拖拽模式",
    "editor.width": "宽",
    "editor.height": "高",
    "editor.fontSize": "字号",
    "editor.fontWeight": "字重",
    "editor.fontColor": "颜色",
    "prompt.title": "# 这个页面要改的内容",
    "prompt.page": "## 页面信息",
    "prompt.url": "页面链接：{value}",
    "prompt.pageTitle": "页面名称：{value}",
    "prompt.framework": "页面技术信息（如果识别到）：{value}",
    "prompt.requests": "## 需要改什么",
    "prompt.requestedChange": "修改要求：",
    "prompt.selectors": "如何找到它（CSS）：",
    "prompt.xpath": "如何找到它（XPath）：",
    "prompt.context": "附近文字：",
    "prompt.html": "页面片段：",
    "prompt.instructions": "## 给 AI 的说明",
    "prompt.instruction1": "请根据下面的信息找到对应代码，并完成这些修改。",
    "prompt.instruction2": "如果几条修改指向同一个可复用部分，优先在那个共用部分里修改。",
    "prompt.instruction3": "除非要求明确提出要大改，否则尽量保持原来的视觉风格和表达方式。",
    "prompt.instruction4": "最后简单说明你改了哪些文件，以及为什么这样改。",
    "common.none": "无",
    "common.empty": "无"
  }
} as const;

type MessageKey = keyof typeof messages.en;

export const getEffectiveLocale = (
  preference: LanguagePreference,
  browserLanguage: string
): Locale => {
  if (preference === "en" || preference === "zh-CN") {
    return preference;
  }

  return browserLanguage.toLowerCase().startsWith("zh") ? "zh-CN" : "en";
};

export const getBrowserLanguage = () =>
  chrome.i18n?.getUILanguage?.() ?? navigator.language ?? "en";

export const t = (
  locale: Locale,
  key: MessageKey,
  variables?: Record<string, string | number>
) => {
  const template = messages[locale][key] ?? messages.en[key];
  if (!variables) {
    return template;
  }

  return Object.entries(variables).reduce<string>(
    (result, [name, value]) => result.replaceAll(`{${name}}`, String(value)),
    template
  );
};
