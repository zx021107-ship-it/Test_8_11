import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { catalog } from "./server/catalog.mjs";

function localCatalogApi() {
  return {
    name: "toonhub-local-api",
    configureServer(server) {
      server.middlewares.use("/api/health", (_req, res) => {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify({ ok: true, service: "toonhub-local-api" }));
      });
      server.middlewares.use("/api/characters", (_req, res) => {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify({ items: catalog }));
      });
    },
  };
}

export default defineConfig({
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.tsx"],
    },
  },
  plugins: [react(), localCatalogApi()],
});
