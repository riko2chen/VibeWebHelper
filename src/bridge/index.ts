import { startBridgeServer } from "./server";

const port = Number(process.env.PORT ?? "3847");
const outputRoot = process.env.VIBE_WEB_HELPER_OUTPUT_ROOT;

startBridgeServer({
  port,
  outputRoot
}).then(({ port: resolvedPort }) => {
  console.info(`Vibe Web Helper bridge listening on http://127.0.0.1:${resolvedPort}`);
});
