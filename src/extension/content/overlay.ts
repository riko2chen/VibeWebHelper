export type Overlay = {
  highlight: (element: Element) => void;
  clear: () => void;
  cleanup: () => void;
};

export const createOverlay = (): Overlay => {
  const node = document.createElement("div");
  node.setAttribute("data-vibe-web-helper", "overlay");

  Object.assign(node.style, {
    position: "fixed",
    pointerEvents: "none",
    zIndex: "2147483646",
    border: "1.5px solid #0d99ff",
    background: "rgba(13, 153, 255, 0.08)",
    borderRadius: "4px",
    display: "none",
    transition: "top 60ms ease, left 60ms ease, width 60ms ease, height 60ms ease"
  });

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
