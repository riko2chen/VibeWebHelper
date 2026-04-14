type InspectorOptions = {
  ignoreRoot: Element | null;
  onHover: (element: Element | null) => void;
  onCapture: (element: Element) => void;
};

export type Inspector = {
  cleanup: () => void;
  setEnabled: (value: boolean) => void;
};

export const createInspector = ({
  ignoreRoot,
  onHover,
  onCapture
}: InspectorOptions): Inspector => {
  let enabled = true;
  let shiftPressed = false;

  const shouldIgnore = (target: EventTarget | null) =>
    !(target instanceof Element) || Boolean(ignoreRoot?.contains(target));

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!enabled) return;
    if (event.key === "Shift") {
      shiftPressed = true;
    }
  };

  const handleKeyUp = (event: KeyboardEvent) => {
    if (event.key === "Shift") {
      shiftPressed = false;
      onHover(null);
    }
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (!enabled) return;
    if (!shiftPressed && !event.shiftKey) {
      return;
    }

    if (shouldIgnore(event.target)) {
      return;
    }

    onHover(event.target);
  };

  const handleClick = (event: MouseEvent) => {
    if (!enabled) return;
    if (!shiftPressed && !event.shiftKey) {
      return;
    }

    if (shouldIgnore(event.target)) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    onCapture(event.target);
  };

  document.addEventListener("keydown", handleKeyDown);
  document.addEventListener("keyup", handleKeyUp);
  document.addEventListener("pointermove", handlePointerMove);
  document.addEventListener("click", handleClick, true);

  return {
    cleanup: () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("keyup", handleKeyUp);
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("click", handleClick, true);
    },
    setEnabled: (value: boolean) => {
      enabled = value;
      if (!enabled) {
        shiftPressed = false;
        onHover(null);
      }
    }
  };
};
