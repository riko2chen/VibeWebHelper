export type Overlay = {
  highlight: (element: Element) => void;
  clear: () => void;
  cleanup: () => void;
};

export const createOverlay = (): Overlay => {
  const node = document.createElement("div");
  node.setAttribute("data-vibe-web-helper", "overlay");
  node.style.position = "fixed";
  node.style.pointerEvents = "none";
  node.style.zIndex = "2147483646";
  node.style.border = "2px solid #0f766e";
  node.style.background = "rgba(15, 118, 110, 0.14)";
  node.style.borderRadius = "10px";
  node.style.display = "none";
  document.body.append(node);

  return {
    highlight: (element) => {
      const rect = element.getBoundingClientRect();
      node.style.display = "block";
      node.style.top = `${rect.top}px`;
      node.style.left = `${rect.left}px`;
      node.style.width = `${rect.width}px`;
      node.style.height = `${rect.height}px`;
    },
    clear: () => {
      node.style.display = "none";
    },
    cleanup: () => {
      node.remove();
    }
  };
};
