type DialogState = {
  title: string;
  summary: string;
  anchorRect: DOMRect | { x: number; y: number; width: number; height: number };
};

type DialogSubmit = {
  instruction: string;
};

type DialogController = {
  element: HTMLElement;
  open: (state: DialogState) => void;
  close: () => void;
  setStatus: (message: string) => void;
};

type DialogOptions = {
  onSubmit: (result: DialogSubmit) => void | Promise<void>;
  onCancel: () => void;
};

type ViewportSize = {
  width: number;
  height: number;
};

type DialogSize = {
  width: number;
  height: number;
};

const GAP = 12;
const EDGE_PADDING = 16;

export const getDialogPosition = (
  anchorRect: { x: number; y: number; width: number; height: number },
  viewport: ViewportSize,
  dialog: DialogSize
) => {
  const maxLeft = viewport.width - dialog.width - EDGE_PADDING;
  const maxTop = viewport.height - dialog.height - EDGE_PADDING;
  const preferredTop = anchorRect.y + anchorRect.height + GAP;
  const fallbackTop = anchorRect.y - dialog.height - GAP;
  const top = preferredTop <= maxTop ? preferredTop : Math.max(EDGE_PADDING, fallbackTop);

  return {
    left: Math.max(EDGE_PADDING, Math.min(anchorRect.x, maxLeft)),
    top: Math.max(EDGE_PADDING, Math.min(top, maxTop))
  };
};

export const createDialog = ({ onSubmit, onCancel }: DialogOptions): DialogController => {
  const root = document.createElement("section");
  root.setAttribute("data-vibe-web-helper", "dialog");
  root.style.position = "fixed";
  root.style.top = "24px";
  root.style.left = "24px";
  root.style.width = "320px";
  root.style.zIndex = "2147483647";
  root.style.background = "#0f172a";
  root.style.color = "#e2e8f0";
  root.style.padding = "16px";
  root.style.borderRadius = "14px";
  root.style.boxShadow = "0 20px 45px rgba(15, 23, 42, 0.35)";
  root.style.fontFamily = "ui-sans-serif, system-ui, sans-serif";
  root.style.display = "none";

  const title = document.createElement("h2");
  title.style.margin = "0 0 8px";
  title.style.fontSize = "16px";

  const summary = document.createElement("p");
  summary.style.margin = "0 0 12px";
  summary.style.fontSize = "13px";
  summary.style.lineHeight = "1.4";
  summary.style.color = "#cbd5e1";

  const textarea = document.createElement("textarea");
  textarea.rows = 5;
  textarea.placeholder = "Describe the UI change you want.";
  textarea.style.width = "100%";
  textarea.style.boxSizing = "border-box";
  textarea.style.borderRadius = "10px";
  textarea.style.border = "1px solid #334155";
  textarea.style.background = "#020617";
  textarea.style.color = "#f8fafc";
  textarea.style.padding = "10px";

  const status = document.createElement("p");
  status.style.margin = "10px 0 0";
  status.style.fontSize = "12px";
  status.style.color = "#93c5fd";

  const buttonRow = document.createElement("div");
  buttonRow.style.display = "flex";
  buttonRow.style.gap = "8px";
  buttonRow.style.marginTop = "12px";

  const cancel = document.createElement("button");
  cancel.textContent = "Cancel";
  cancel.type = "button";
  cancel.style.flex = "1";

  const submit = document.createElement("button");
  submit.textContent = "Save";
  submit.type = "button";
  submit.style.flex = "1";
  submit.style.background = "#14b8a6";
  submit.style.color = "#042f2e";

  for (const button of [cancel, submit]) {
    button.style.border = "none";
    button.style.borderRadius = "10px";
    button.style.padding = "10px 12px";
    button.style.fontWeight = "600";
    button.style.cursor = "pointer";
  }

  buttonRow.append(cancel, submit);
  root.append(title, summary, textarea, buttonRow, status);
  document.body.append(root);

  cancel.addEventListener("click", () => {
    textarea.value = "";
    status.textContent = "";
    root.style.display = "none";
    onCancel();
  });

  submit.addEventListener("click", async () => {
    const instruction = textarea.value.trim();
    if (!instruction) {
      status.textContent = "Enter a change request first.";
      return;
    }
    textarea.value = "";
    status.textContent = "";
    root.style.display = "none";
    try {
      await onSubmit({ instruction });
    } catch (error) {
      console.error("Vibe Web Helper submit failed", error);
    }
  });

  return {
    element: root,
    open: (state) => {
      title.textContent = state.title;
      summary.textContent = state.summary;
      status.textContent = "";
      root.style.display = "block";
      const position = getDialogPosition(
        state.anchorRect,
        { width: window.innerWidth, height: window.innerHeight },
        { width: root.offsetWidth || 320, height: root.offsetHeight || 220 }
      );
      root.style.left = `${position.left}px`;
      root.style.top = `${position.top}px`;
      textarea.focus();
    },
    close: () => {
      root.style.display = "none";
      textarea.value = "";
      status.textContent = "";
    },
    setStatus: (message) => {
      status.textContent = message;
    }
  };
};
