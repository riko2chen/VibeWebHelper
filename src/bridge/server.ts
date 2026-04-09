import { createServer } from "node:http";

import { getDefaultOutputRoot } from "./fsPaths";
import { createRequestHandler } from "./routes";

export type BridgeServerOptions = {
  port?: number;
  outputRoot?: string;
  projectMappings?: Record<string, string>;
};

export const startBridgeServer = ({
  port = 3847,
  outputRoot = getDefaultOutputRoot(),
  projectMappings = {}
}: BridgeServerOptions = {}) => {
  const server = createServer(
    createRequestHandler({
      outputRoot,
      projectMappings
    })
  );

  return new Promise<{ server: ReturnType<typeof createServer>; port: number }>((resolve) => {
    server.listen(port, () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        resolve({ server, port });
        return;
      }
      resolve({ server, port: address.port });
    });
  });
};
