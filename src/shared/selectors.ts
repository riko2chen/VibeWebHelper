const escapeAttribute = (value: string) => value.replace(/"/g, '\\"');

const getXPathSegment = (element: Element) => {
  const tagName = element.tagName.toLowerCase();
  const parent = element.parentElement;
  if (!parent) {
    return `/${tagName}`;
  }

  const siblings = Array.from(parent.children).filter((candidate) => candidate.tagName === element.tagName);
  const index = siblings.indexOf(element) + 1;
  return `/${tagName}[${index}]`;
};

export const buildXPath = (element: Element) => {
  const segments: string[] = [];
  let current: Element | null = element;

  while (current) {
    segments.unshift(getXPathSegment(current));
    current = current.parentElement;
  }

  return segments.join("");
};

export const getSelectorCandidates = (element: Element) => {
  const css: string[] = [];

  const testId = element.getAttribute("data-testid") ?? element.getAttribute("data-test");
  if (testId) {
    css.push(`[data-testid="${escapeAttribute(testId)}"]`);
  }

  const id = element.getAttribute("id");
  if (id) {
    css.push(`#${CSS.escape(id)}`);
  }

  const role = element.getAttribute("role");
  if (role) {
    css.push(`${element.tagName.toLowerCase()}[role="${escapeAttribute(role)}"]`);
  }

  css.push(element.tagName.toLowerCase());

  return {
    css: Array.from(new Set(css)),
    xpath: [buildXPath(element)]
  };
};
