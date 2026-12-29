import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { newsHandler } from "./server/news.js";
import { aiHandler } from "./server/ai.js";
import { askHandler } from "./server/ask.js";
import { briefHandler } from "./server/brief.js";

const routes = {
  "/api/news": newsHandler,
  "/api/ai": aiHandler,
  "/api/ask": askHandler,
  "/api/brief": briefHandler,
};
const addRoutes = (server) => {
  for (const [path, handler] of Object.entries(routes))
    server.middlewares.use(path, handler);
};
const api = {
  name: "api",
  configureServer: addRoutes,
  configurePreviewServer: addRoutes,
};

export default defineConfig(({ mode }) => {
  process.env.GEMINI_API_KEY ??= loadEnv(
    mode,
    process.cwd(),
    "",
  ).GEMINI_API_KEY;
  return { plugins: [react(), api] };
});
