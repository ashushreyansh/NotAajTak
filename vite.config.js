import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { newsHandler } from "./server/news.js";
import { aiHandler } from "./server/ai.js";
import { askHandler } from "./server/ask.js";
import { briefHandler } from "./server/brief.js";
import { checkHandler } from "./server/check.js";

const routes = {
  "/api/news": newsHandler,
  "/api/ai": aiHandler,
  "/api/ask": askHandler,
  "/api/brief": briefHandler,
  "/api/check": checkHandler,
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
  const env = loadEnv(mode, process.cwd(), "");
  for (const key of ["GEMINI_API_KEY", "TAVILY_API_KEY", "FACTCHECK_API_KEY"]) {
    if (env[key]) process.env[key] ??= env[key];
  }
  return { plugins: [react(), api] };
});
