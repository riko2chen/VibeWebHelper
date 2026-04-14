type DialogState = {
  title: string;
  summary: string;
  target: HTMLElement;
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
  onDragModeRequest?: (target: HTMLElement) => void;
  copy?: {
    placeholder: string;
    cancel: string;
    save: string;
    dragMode: string;
    empty: string;
  };
};

type ViewportSize = { width: number; height: number };
type DialogSize = { width: number; height: number };

const GAP = 10;
const EDGE = 12;

export const getDialogPosition = (
  anchor: { x: number; y: number; width: number; height: number },
  vp: ViewportSize,
  dl: DialogSize
) => {
  const maxL = vp.width - dl.width - EDGE;
  const maxT = vp.height - dl.height - EDGE;
  const below = anchor.y + anchor.height + GAP;
  const above = anchor.y - dl.height - GAP;
  const top = below <= maxT ? below : Math.max(EDGE, above);
  return {
    left: Math.max(EDGE, Math.min(anchor.x, maxL)),
    top: Math.max(EDGE, Math.min(top, maxT))
  };
};

const s = (el: HTMLElement, styles: Partial<CSSStyleDeclaration>) => Object.assign(el.style, styles);

export const createDialog = ({ onSubmit, onCancel, onDragModeRequest, copy }: DialogOptions): DialogController => {
  const l = {
    placeholder: copy?.placeholder ?? "What should change?",
    cancel: copy?.cancel ?? "Cancel",
    save: copy?.save ?? "Save",
    dragMode: copy?.dragMode ?? "Drag mode",
    empty: copy?.empty ?? "Describe the change first."
  };
  let currentTarget: HTMLElement | null = null;

  const root = document.createElement("section");
  root.setAttribute("data-vibe-web-helper", "dialog");
  s(root, {
    position: "fixed",
    top: "24px",
    left: "24px",
    width: "260px",
    zIndex: "2147483647",
    background: "#2c2c2c",
    color: "#fff",
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid rgba(255,255,255,0.08)",
    boxShadow: "0 16px 48px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(0,0,0,0.2)",
    fontFamily: "-apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif",
    fontSize: "13px",
    display: "none",
    opacity: "0",
    transform: "translateY(4px)",
    transition: "opacity 150ms cubic-bezier(0.2,0,0,1), transform 150ms cubic-bezier(0.2,0,0,1)"
  });

  const title = document.createElement("p");
  s(title, {
    margin: "0 0 8px",
    fontSize: "11px",
    fontWeight: "500",
    color: "rgba(255,255,255,0.35)",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap"
  });

  const textarea = document.createElement("textarea");
  textarea.rows = 2;
  textarea.placeholder = l.placeholder;
  s(textarea, {
    width: "100%",
    boxSizing: "border-box",
    borderRadius: "6px",
    border: "1px solid rgba(255,255,255,0.08)",
    background: "#1a1a1a",
    color: "#fff",
    padding: "8px 10px",
    fontSize: "13px",
    lineHeight: "1.5",
    resize: "vertical",
    fontFamily: "inherit",
    outline: "none",
    transition: "border-color 150ms ease"
  });
  textarea.addEventListener("focus", () => { textarea.style.borderColor = "rgba(13,153,255,0.5)"; });
  textarea.addEventListener("blur", () => { textarea.style.borderColor = "rgba(255,255,255,0.08)"; });

  const status = document.createElement("p");
  s(status, { margin: "6px 0 0", fontSize: "11px", color: "rgba(255,255,255,0.3)" });

  const btnRow = document.createElement("div");
  s(btnRow, { display: "flex", gap: "6px", marginTop: "8px" });

  const mkBtn = (text: string, primary: boolean) => {
    const b = document.createElement("button");
    b.textContent = text;
    b.type = "button";
    s(b, {
      flex: "1",
      border: "none",
      borderRadius: "6px",
      padding: "7px 10px",
      fontWeight: "600",
      fontSize: "12px",
      cursor: "pointer",
      fontFamily: "inherit",
      transition: "all 120ms ease",
      background: primary ? "#0d99ff" : "rgba(255,255,255,0.08)",
      color: primary ? "#fff" : "rgba(255,255,255,0.6)"
    });
    b.addEventListener("mouseenter", () => { b.style.background = primary ? "#0b85e0" : "rgba(255,255,255,0.12)"; });
    b.addEventListener("mouseleave", () => { b.style.background = primary ? "#0d99ff" : "rgba(255,255,255,0.08)"; });
    return b;
  };

  const cancel = mkBtn(l.cancel, false);
  const submit = mkBtn(l.save, true);
  const dragMode = mkBtn(l.dragMode, false);
  dragMode.style.flex = "0 0 auto";
  dragMode.style.paddingInline = "12px";
  dragMode.addEventListener("click", () => {
    if (currentTarget && onDragModeRequest) {
      closeDialog();
      onDragModeRequest(currentTarget);
    }
  });
  btnRow.append(dragMode, cancel, submit);
  root.append(title, textarea, btnRow, status);
  document.body.append(root);

  const closeDialog = () => {
    root.style.opacity = "0";
    root.style.transform = "translateY(4px)";
    setTimeout(() => { root.style.display = "none"; }, 140);
    textarea.value = "";
    status.textContent = "";
  };

  cancel.addEventListener("click", () => { closeDialog(); onCancel(); });

  submit.addEventListener("click", async () => {
    const instruction = textarea.value.trim();
    if (!instruction) { status.textContent = l.empty; return; }
    closeDialog();
    try { await onSubmit({ instruction }); }
    catch (e) { console.error("Vibe Web Helper submit failed", e); }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && root.style.display !== "none") { closeDialog(); onCancel(); }
  });

  return {
    element: root,
    open: (state) => {
      currentTarget = state.target;
      title.textContent = state.title;
      status.textContent = "";
      root.style.display = "block";
      const pos = getDialogPosition(
        state.anchorRect,
        { width: window.innerWidth, height: window.innerHeight },
        { width: root.offsetWidth || 260, height: root.offsetHeight || 160 }
      );
      root.style.left = `${pos.left}px`;
      root.style.top = `${pos.top}px`;
      requestAnimationFrame(() => {
        root.style.opacity = "1";
        root.style.transform = "translateY(0)";
      });
      textarea.focus();
    },
    close: closeDialog,
    setStatus: (m) => { status.textContent = m; }
  };
};
