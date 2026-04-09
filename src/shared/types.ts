export type SendMode = "single" | "page_batch";

export type ProjectMatchStatus = "matched" | "ambiguous" | "unmatched";

export type SelectorCapture = {
  css: string[];
  xpath: string[];
};

export type PageContext = {
  url: string;
  title: string;
  detectedFramework?: string | null;
};

export type EditItem = {
  itemId: string;
  selectors: SelectorCapture;
  elementText: string;
  htmlSnippet: string;
  contextText: string;
  rect: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  instruction: string;
  capturedAt: string;
};

export type ProjectMatch = {
  status: ProjectMatchStatus;
  projectRoot: string | null;
  confidence: number;
  reason: string;
  frameworkHints: string[];
};

export type CaptureItemRequest = {
  page: PageContext;
  item: EditItem;
  projectMappings?: Record<string, string>;
  outputRoot?: string;
};

export type CapturePageBatchRequest = {
  page: PageContext;
  items: EditItem[];
  projectMappings?: Record<string, string>;
  outputRoot?: string;
};

export type TaskPacket = {
  taskId: string;
  mode: SendMode;
  page: PageContext;
  projectMatch: ProjectMatch;
  items: EditItem[];
};
