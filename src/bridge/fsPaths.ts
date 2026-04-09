import { homedir } from "node:os";
import { join } from "node:path";

export const getDefaultOutputRoot = () => join(homedir(), ".vibe-web-helper", "tasks");
