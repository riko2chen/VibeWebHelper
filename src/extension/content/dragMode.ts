/* ── Drag mode: enable free-position dragging for captured elements ── */

export type DragRecord = {
  elementKey: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
};

export type DragModeController = {
  activate: (target: HTMLElement) => void;
  deactivate: () => void;
  isActive: () => boolean;
  getRecord: (elementKey: string) => DragRecord | undefined;
};

type DragModeOptions = {
  ignoreRoot: Element | null;
  onDragEnd: (record: DragRecord, target: HTMLElement) => void;
};

const elementKeyOf = (el: HTMLElement): string => {
  // Build a stable key from tag + text + position in DOM
  const tag = el.tagName.toLowerCase();
  const text = (el.textContent ?? "").trim().slice(0, 40);
  const path: string[] = [];
  let node: HTMLElement | null = el;
  for (let i = 0; i < 3 && node; i++) {
    const parent = node.parentElement;
    if (!parent) break;
    const siblings = Array.from(parent.children);
    const idx = siblings.indexOf(node);
    path.unshift(`${node.tagName.toLowerCase()}[${idx}]`);
    node = parent;
  }
  return `${path.join(">")}::${tag}::${text}`;
};

export const createDragMode = ({ ignoreRoot, onDragEnd }: DragModeOptions): DragModeController => {
  const records = new Map<string, DragRecord>();
  let active = false;
  let currentTarget: HTMLElement | null = null;
  let currentKey = "";
  let startX = 0;
  let startY = 0;
  let offsetX = 0;
  let offsetY = 0;
  let origTransform = "";
  let origPosition = "";
  let dragOverlay: HTMLElement | null = null;

  const handlePointerDown = (e: PointerEvent) => {
    if (!active || !currentTarget) return;
    if (ignoreRoot?.contains(e.target as Node)) return;
    if (e.target !== currentTarget && !currentTarget.contains(e.target as Node)) return;

    e.preventDefault();
    e.stopPropagation();

    const rect = currentTarget.getBoundingClientRect();
    startX = rect.left;
    startY = rect.top;
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    origTransform = currentTarget.style.transform;
    origPosition = currentTarget.style.position;

    // Ensure the element can be positioned
    const cs = getComputedStyle(currentTarget);
    if (cs.position === "static") {
      currentTarget.style.position = "relative";
    }

    // Show drag overlay to capture all pointer events
    dragOverlay = document.createElement("div");
    Object.assign(dragOverlay.style, {
      position: "fixed",
      inset: "0",
      zIndex: "2147483645",
      cursor: "grabbing"
    });
    dragOverlay.setAttribute("data-vibe-web-helper", "drag-overlay");
    document.body.append(dragOverlay);

    currentTarget.style.cursor = "grabbing";
    currentTarget.style.zIndex = "999999";
    currentTarget.style.transition = "none";

    document.addEventListener("pointermove", handlePointerMove, true);
    document.addEventListener("pointerup", handlePointerUp, true);
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (!currentTarget) return;
    e.preventDefault();
    e.stopPropagation();

    const dx = e.clientX - offsetX - startX;
    const dy = e.clientY - offsetY - startY;
    currentTarget.style.transform = `translate(${dx}px, ${dy}px)`;
  };

  const handlePointerUp = (e: PointerEvent) => {
    if (!currentTarget) return;
    e.preventDefault();
    e.stopPropagation();

    document.removeEventListener("pointermove", handlePointerMove, true);
    document.removeEventListener("pointerup", handlePointerUp, true);
    dragOverlay?.remove();
    dragOverlay = null;

    currentTarget.style.cursor = "";
    currentTarget.style.zIndex = "";
    currentTarget.style.transition = "";

    const rect = currentTarget.getBoundingClientRect();
    const endX = rect.left;
    const endY = rect.top;

    // Check if actually moved
    if (Math.abs(endX - startX) < 2 && Math.abs(endY - startY) < 2) return;

    const existing = records.get(currentKey);
    const record: DragRecord = {
      elementKey: currentKey,
      from: existing ? existing.from : { x: Math.round(startX), y: Math.round(startY) },
      to: { x: Math.round(endX), y: Math.round(endY) }
    };
    records.set(currentKey, record);
    onDragEnd(record, currentTarget);
  };

  return {
    activate: (target: HTMLElement) => {
      // Deactivate previous if different
      if (currentTarget && currentTarget !== target) {
        currentTarget.style.cursor = "";
      }

      currentTarget = target;
      currentKey = elementKeyOf(target);
      active = true;
      target.style.cursor = "grab";

      document.addEventListener("pointerdown", handlePointerDown, true);
    },

    deactivate: () => {
      active = false;
      if (currentTarget) {
        currentTarget.style.cursor = "";
      }
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("pointermove", handlePointerMove, true);
      document.removeEventListener("pointerup", handlePointerUp, true);
      dragOverlay?.remove();
      dragOverlay = null;
    },

    isActive: () => active,

    getRecord: (key: string) => records.get(key)
  };
};
