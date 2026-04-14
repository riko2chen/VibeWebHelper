import { getDialogPosition } from "./dialog";

/* ── Types ──────────────────────────────── */

export type StyleEditorController = {
  element: HTMLElement;
  open: (state: StyleEditorState) => void;
  close: () => void;
};

export type StyleEditorState = {
  target: HTMLElement;
  title: string;
  anchorRect: DOMRect | { x: number; y: number; width: number; height: number };
};

type StyleSnapshot = {
  width: string;
  height: string;
  fontSize: string;
  fontWeight: string;
  color: string;
};

type StyleEditorOptions = {
  onSave: (result: { instruction: string }) => void | Promise<void>;
  onCancel: () => void;
  onDragModeRequest: (target: HTMLElement) => void;
  copy?: {
    save: string;
    cancel: string;
    dragMode: string;
    width: string;
    height: string;
    fontSize: string;
    fontWeight: string;
    fontColor: string;
    placeholder: string;
    empty: string;
  };
};

/* ── Helpers ─────────────────────────────── */

const s = (el: HTMLElement, styles: Partial<CSSStyleDeclaration>) =>
  Object.assign(el.style, styles);

const SIZES = [
  "16","20","24","28","32","36","40","48","56","64","72","80",
  "96","112","120","140","160","180","200","240","280","320",
  "360","400","480","560","640","720","800","960","1024","1200"
];

const FONT_SIZES = [
  "10","11","12","13","14","15","16","18",
  "20","24","28","32","36","40","48","56","64","72"
];

const FONT_WEIGHTS = [
  { value: "100", label: "100 Thin" },
  { value: "200", label: "200 Extra Light" },
  { value: "300", label: "300 Light" },
  { value: "400", label: "400 Normal" },
  { value: "500", label: "500 Medium" },
  { value: "600", label: "600 Semi Bold" },
  { value: "700", label: "700 Bold" },
  { value: "800", label: "800 Extra Bold" },
  { value: "900", label: "900 Black" }
];

const readStyles = (el: HTMLElement): StyleSnapshot => {
  const cs = getComputedStyle(el);
  return {
    width: String(Math.round(el.getBoundingClientRect().width)),
    height: String(Math.round(el.getBoundingClientRect().height)),
    fontSize: String(Math.round(parseFloat(cs.fontSize))),
    fontWeight: cs.fontWeight,
    color: cs.color
  };
};

const rgbToHex = (rgb: string): string => {
  const m = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return rgb;
  const r = parseInt(m[1], 10);
  const g = parseInt(m[2], 10);
  const b = parseInt(m[3], 10);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};

const nearest = (list: string[], value: string): string => {
  const val = parseFloat(value);
  let best = list[0];
  let bestDist = Infinity;
  for (const item of list) {
    const d = Math.abs(parseFloat(item) - val);
    if (d < bestDist) { bestDist = d; best = item; }
  }
  return best;
};

const nearestWeight = (w: string): string => {
  const val = parseInt(w, 10) || 400;
  let best = "400";
  let bestDist = Infinity;
  for (const fw of FONT_WEIGHTS) {
    const d = Math.abs(parseInt(fw.value, 10) - val);
    if (d < bestDist) { bestDist = d; best = fw.value; }
  }
  return best;
};

/* ── Shared select builder ──────────────── */

const selectStyles: Partial<CSSStyleDeclaration> = {
  flex: "1",
  appearance: "none",
  background: "#1a1a1a",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "5px",
  color: "#fff",
  padding: "5px 24px 5px 8px",
  fontSize: "12px",
  fontFamily: "inherit",
  cursor: "pointer",
  outline: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='rgba(255,255,255,0.4)'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 8px center",
  transition: "border-color 150ms ease"
};

const labelStyles: Partial<CSSStyleDeclaration> = {
  fontSize: "10px",
  fontWeight: "600",
  color: "rgba(255,255,255,0.3)",
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  width: "28px",
  flexShrink: "0"
};

const buildSelect = (
  label: string,
  options: { value: string; label: string }[],
  onChange: (value: string) => void
) => {
  const row = document.createElement("div");
  s(row, { display: "flex", alignItems: "center", gap: "8px" });
  const lbl = document.createElement("span");
  lbl.textContent = label;
  s(lbl, labelStyles);
  const select = document.createElement("select");
  s(select, selectStyles);
  select.addEventListener("focus", () => { select.style.borderColor = "rgba(13,153,255,0.5)"; });
  select.addEventListener("blur", () => { select.style.borderColor = "rgba(255,255,255,0.08)"; });
  for (const opt of options) {
    const o = document.createElement("option");
    o.value = opt.value;
    o.textContent = opt.label;
    select.append(o);
  }
  select.addEventListener("change", () => onChange(select.value));
  row.append(lbl, select);
  return { row, select };
};

/* ── Build the popup ─────────────────────── */

export const createStyleEditor = ({
  onSave,
  onCancel,
  onDragModeRequest,
  copy
}: StyleEditorOptions): StyleEditorController => {
  const l = {
    save: copy?.save ?? "Save",
    cancel: copy?.cancel ?? "Cancel",
    dragMode: copy?.dragMode ?? "Drag mode",
    width: copy?.width ?? "W",
    height: copy?.height ?? "H",
    fontSize: copy?.fontSize ?? "Size",
    fontWeight: copy?.fontWeight ?? "Weight",
    fontColor: copy?.fontColor ?? "Color",
    placeholder: copy?.placeholder ?? "What should change?",
    empty: copy?.empty ?? "Describe the change first."
  };

  let currentTarget: HTMLElement | null = null;
  let originalStyles: StyleSnapshot | null = null;
  const changes: Record<string, { from: string; to: string }> = {};

  /* ── Root container ── */

  const root = document.createElement("section");
  root.setAttribute("data-vibe-web-helper", "style-editor");
  s(root, {
    position: "fixed",
    top: "24px",
    left: "24px",
    width: "280px",
    zIndex: "2147483647",
    background: "#2c2c2c",
    color: "#fff",
    padding: "0",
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

  /* ── Drag mode bar (top) ── */

  const dragBar = document.createElement("div");
  s(dragBar, { padding: "8px 12px", borderBottom: "1px solid rgba(255,255,255,0.06)" });

  const dragBtn = document.createElement("button");
  dragBtn.type = "button";
  dragBtn.textContent = l.dragMode;
  s(dragBtn, {
    width: "100%",
    border: "1px dashed rgba(255,255,255,0.15)",
    borderRadius: "6px",
    padding: "6px 10px",
    background: "transparent",
    color: "rgba(255,255,255,0.5)",
    fontSize: "12px",
    fontWeight: "500",
    fontFamily: "inherit",
    cursor: "pointer",
    transition: "all 150ms ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "5px"
  });
  dragBtn.addEventListener("mouseenter", () => {
    dragBtn.style.background = "rgba(255,255,255,0.06)";
    dragBtn.style.color = "rgba(255,255,255,0.8)";
    dragBtn.style.borderColor = "rgba(255,255,255,0.25)";
  });
  dragBtn.addEventListener("mouseleave", () => {
    dragBtn.style.background = "transparent";
    dragBtn.style.color = "rgba(255,255,255,0.5)";
    dragBtn.style.borderColor = "rgba(255,255,255,0.15)";
  });
  dragBtn.addEventListener("click", () => {
    if (currentTarget) onDragModeRequest(currentTarget);
  });
  dragBar.append(dragBtn);

  /* ── Body ── */

  const body = document.createElement("div");
  s(body, { padding: "10px 12px", display: "flex", flexDirection: "column", gap: "8px" });

  /* ── Title ── */

  const title = document.createElement("p");
  s(title, {
    margin: "0",
    fontSize: "11px",
    fontWeight: "500",
    color: "rgba(255,255,255,0.35)",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap"
  });

  /* ── Dimensions row: W / H as dropdowns ── */

  const dimRow = document.createElement("div");
  s(dimRow, { display: "flex", gap: "6px" });

  const sizeOpts = SIZES.map((v) => ({ value: v, label: `${v}px` }));

  const widthSelect = buildSelect(l.width, sizeOpts, (val) => {
    if (!currentTarget || !originalStyles) return;
    currentTarget.style.width = `${val}px`;
    recordChange("width", l.width, `${originalStyles.width}px`, `${val}px`);
  });

  const heightSelect = buildSelect(l.height, sizeOpts, (val) => {
    if (!currentTarget || !originalStyles) return;
    currentTarget.style.height = `${val}px`;
    recordChange("height", l.height, `${originalStyles.height}px`, `${val}px`);
  });

  dimRow.append(widthSelect.row, heightSelect.row);

  /* ── Font size ── */

  const fontSizeSelect = buildSelect(
    l.fontSize,
    FONT_SIZES.map((v) => ({ value: v, label: `${v}px` })),
    (val) => {
      if (!currentTarget || !originalStyles) return;
      currentTarget.style.fontSize = `${val}px`;
      recordChange("fontSize", l.fontSize, `${originalStyles.fontSize}px`, `${val}px`);
    }
  );

  /* ── Font weight (standalone) ── */

  const weightSeparator = document.createElement("div");
  s(weightSeparator, {
    borderTop: "1px solid rgba(255,255,255,0.06)",
    margin: "2px 0"
  });

  const fontWeightSelect = buildSelect(
    l.fontWeight,
    FONT_WEIGHTS.map((fw) => ({ value: fw.value, label: fw.label })),
    (val) => {
      if (!currentTarget || !originalStyles) return;
      currentTarget.style.fontWeight = val;
      const fromLabel = FONT_WEIGHTS.find((w) => w.value === nearestWeight(originalStyles!.fontWeight))?.label ?? originalStyles.fontWeight;
      const toLabel = FONT_WEIGHTS.find((w) => w.value === val)?.label ?? val;
      recordChange("fontWeight", l.fontWeight, fromLabel, toLabel);
    }
  );

  /* ── Color row ── */

  const colorRow = document.createElement("div");
  s(colorRow, { display: "flex", alignItems: "center", gap: "8px" });

  const colorLabel = document.createElement("span");
  colorLabel.textContent = l.fontColor;
  s(colorLabel, labelStyles);

  const colorInput = document.createElement("input");
  colorInput.type = "color";
  s(colorInput, {
    width: "28px",
    height: "28px",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "5px",
    background: "#1a1a1a",
    cursor: "pointer",
    padding: "2px"
  });

  const colorHex = document.createElement("span");
  s(colorHex, {
    fontSize: "12px",
    fontFamily: "SF Mono, ui-monospace, Menlo, monospace",
    color: "rgba(255,255,255,0.6)"
  });

  colorInput.addEventListener("input", () => {
    if (!currentTarget || !originalStyles) return;
    const val = colorInput.value;
    currentTarget.style.color = val;
    colorHex.textContent = val;
    recordChange("color", l.fontColor, rgbToHex(originalStyles.color), val);
  });

  colorRow.append(colorLabel, colorInput, colorHex);

  /* ── Textarea (same as original dialog) ── */

  const textSeparator = document.createElement("div");
  s(textSeparator, {
    borderTop: "1px solid rgba(255,255,255,0.06)",
    margin: "2px 0"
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
  s(status, { margin: "0", fontSize: "11px", color: "rgba(255,255,255,0.3)" });

  /* ── Button row ── */

  const btnRow = document.createElement("div");
  s(btnRow, { display: "flex", gap: "6px", marginTop: "2px" });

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

  const cancelBtn = mkBtn(l.cancel, false);
  const saveBtn = mkBtn(l.save, true);
  btnRow.append(cancelBtn, saveBtn);

  /* ── Assemble ── */

  body.append(
    title,
    dimRow,
    fontSizeSelect.row,
    weightSeparator,
    fontWeightSelect.row,
    colorRow,
    textSeparator,
    textarea,
    btnRow,
    status
  );
  root.append(dragBar, body);

  /* ── Change tracking ── */

  const recordChange = (key: string, label: string, from: string, to: string) => {
    if (from === to) {
      delete changes[key];
    } else {
      changes[key] = { from, to };
    }
  };

  const buildInstruction = (): string => {
    const parts: string[] = [];

    // Style changes
    for (const [key, { from, to }] of Object.entries(changes)) {
      const label = key === "width" ? l.width
        : key === "height" ? l.height
        : key === "fontSize" ? l.fontSize
        : key === "fontWeight" ? l.fontWeight
        : key === "color" ? l.fontColor
        : key;
      parts.push(`${label}: ${from} → ${to}`);
    }

    // Custom instruction from textarea
    const custom = textarea.value.trim();
    if (custom) parts.push(custom);

    return parts.join("\n");
  };

  /* ── Open / close ── */

  const closeEditor = () => {
    root.style.opacity = "0";
    root.style.transform = "translateY(4px)";
    setTimeout(() => { root.style.display = "none"; }, 140);
    for (const key of Object.keys(changes)) delete changes[key];
    textarea.value = "";
    status.textContent = "";
  };

  const revertStyles = () => {
    if (!currentTarget || !originalStyles) return;
    currentTarget.style.width = "";
    currentTarget.style.height = "";
    currentTarget.style.fontSize = "";
    currentTarget.style.fontWeight = "";
    currentTarget.style.color = "";
  };

  cancelBtn.addEventListener("click", () => {
    revertStyles();
    closeEditor();
    onCancel();
  });

  saveBtn.addEventListener("click", async () => {
    const instruction = buildInstruction();
    if (!instruction) {
      status.textContent = l.empty;
      return;
    }
    closeEditor();
    try { await onSave({ instruction }); }
    catch (e) { console.error("Vibe Web Helper style save failed", e); }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && root.style.display !== "none") {
      revertStyles();
      closeEditor();
      onCancel();
    }
  });

  return {
    element: root,
    open: (state) => {
      currentTarget = state.target;
      originalStyles = readStyles(state.target);
      for (const key of Object.keys(changes)) delete changes[key];
      textarea.value = "";
      status.textContent = "";

      title.textContent = state.title;
      widthSelect.select.value = nearest(SIZES, originalStyles.width);
      heightSelect.select.value = nearest(SIZES, originalStyles.height);
      fontSizeSelect.select.value = nearest(FONT_SIZES, originalStyles.fontSize);
      fontWeightSelect.select.value = nearestWeight(originalStyles.fontWeight);
      colorInput.value = rgbToHex(originalStyles.color);
      colorHex.textContent = rgbToHex(originalStyles.color);

      root.style.display = "block";
      const pos = getDialogPosition(
        state.anchorRect,
        { width: window.innerWidth, height: window.innerHeight },
        { width: root.offsetWidth || 280, height: root.offsetHeight || 340 }
      );
      root.style.left = `${pos.left}px`;
      root.style.top = `${pos.top}px`;
      requestAnimationFrame(() => {
        root.style.opacity = "1";
        root.style.transform = "translateY(0)";
      });
      textarea.focus();
    },
    close: closeEditor
  };
};

/* ── Detection: is it a text/button element? ── */

const TEXT_TAGS = new Set(["BUTTON", "A", "SPAN", "P", "H1", "H2", "H3", "H4", "H5", "H6", "LABEL", "LI", "TD", "TH", "CAPTION", "FIGCAPTION", "LEGEND", "SUMMARY", "STRONG", "EM", "B", "I", "SMALL", "MARK", "DEL", "INS", "SUB", "SUP", "ABBR", "CITE", "DFN", "CODE", "KBD", "SAMP", "VAR", "TIME", "DT", "DD", "BLOCKQUOTE"]);

export const isTextElement = (el: Element): el is HTMLElement => {
  if (!(el instanceof HTMLElement)) return false;
  if (TEXT_TAGS.has(el.tagName)) return true;
  if (el.getAttribute("role") === "button") return true;
  if (el.tagName === "DIV" || el.tagName === "SECTION" || el.tagName === "ARTICLE") {
    const text = (el.textContent ?? "").trim();
    if (!text) return false;
    const blocks = el.querySelectorAll("div, p, h1, h2, h3, h4, h5, h6, ul, ol, table, section, article, nav, header, footer");
    return blocks.length === 0;
  }
  return false;
};
