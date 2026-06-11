import { createRequestHandler } from "@remix-run/express";
import express from "express";
import { createServer } from "http";
import { getWebSocketServer } from "./app/services/websocket.server";

async function startServer() {
  const viteDevServer =
    process.env.NODE_ENV === "production"
      ? undefined
      : await import("vite").then((vite) =>
        vite.createServer({
          server: { middlewareMode: true },
        })
      );

  const app = express();
  const PORT = process.env.PORT || 4000;

  // Health check
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Handle asset requests
  if (viteDevServer) {
    app.use(viteDevServer.middlewares);
  } else {
    // Production assets
    app.use(
      "/assets",
      express.static("build/client/assets", { immutable: true, maxAge: "1y" })
    );
    app.use(express.static("build/client", { maxAge: "1h" }));
  }

  // Handle SSR requests
  app.use(
    createRequestHandler({
      build: viteDevServer
        ? () => viteDevServer.ssrLoadModule("virtual:remix/server-build")
        : // @ts-ignore - this file may not exist yet during development
          await import("./build/server/index.js"),
    })
  );

  // Create HTTP server
  const server = createServer(app);

  // Start WebSocket server
  getWebSocketServer();

  // Start HTTP server
  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`WebSocket running on ws://localhost:3001`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
