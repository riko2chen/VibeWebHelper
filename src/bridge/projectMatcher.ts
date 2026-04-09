import type { ProjectMatch } from "../shared/types";

type PageHints = {
  scripts?: string[];
};

const detectFrameworkHints = (hints?: PageHints) => {
  const frameworkHints = new Set<string>();

  for (const script of hints?.scripts ?? []) {
    if (script.includes("@vite/client")) {
      frameworkHints.add("Vite");
    }
    if (script.includes("_next")) {
      frameworkHints.add("Next.js");
    }
    if (script.includes(".tsx") || script.includes("react")) {
      frameworkHints.add("React");
    }
  }

  return Array.from(frameworkHints);
};

export const matchProject = (
  rawUrl: string,
  mappings: Record<string, string>,
  hints?: PageHints
): ProjectMatch => {
  const url = new URL(rawUrl);
  const key = `${url.hostname}:${url.port || (url.protocol === "https:" ? "443" : "80")}`;
  const mappedProject = mappings[key];
  const frameworkHints = detectFrameworkHints(hints);

  if (mappedProject) {
    return {
      status: "matched",
      projectRoot: mappedProject,
      confidence: 1,
      reason: `matched configured mapping for ${key}`,
      frameworkHints
    };
  }

  if (frameworkHints.length > 0) {
    return {
      status: "ambiguous",
      projectRoot: null,
      confidence: 0.45,
      reason: "framework hints found but no explicit project mapping",
      frameworkHints
    };
  }

  return {
    status: "unmatched",
    projectRoot: null,
    confidence: 0,
    reason: "no project signals found",
    frameworkHints: []
  };
};
