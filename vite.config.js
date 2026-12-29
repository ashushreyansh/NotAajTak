import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { handleApi } from "./server/routes.js";

const api = {
  name: "api",
  configureServer: (server) => {
    server.middlewares.use((req, res, next) => handleApi(req, res) || next());
  },
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  for (const key of ["GEMINI_API_KEY", "TAVILY_API_KEY", "FACTCHECK_API_KEY"]) {
    if (env[key]) process.env[key] ??= env[key];
  }
  return { plugins: [react(), api] };
});
