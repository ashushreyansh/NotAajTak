import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { newsHandler } from "./server/news.js";

const newsApi = {
  name: "news-api",
  configureServer: (s) => {
    s.middlewares.use("/api/news", newsHandler);
  },
  configurePreviewServer: (s) => {
    s.middlewares.use("/api/news", newsHandler);
  },
};

export default defineConfig({ plugins: [react(), newsApi] });
