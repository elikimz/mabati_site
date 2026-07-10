import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function createServerApp() {
  const app = express();
  app.set("trust proxy", 1);
  const server = createServer(app);

  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  registerStorageProxy(app);
  registerOAuthRoutes(app);

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    const { setupVite } = await import("./vite");
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Error handling middleware to ensure JSON responses for API errors
  app.use((err: any, req: any, res: any, next: any) => {
    console.error("Unhandled error:", err);
    if (req.path.startsWith("/api/")) {
      res.status(500).json({ error: "Internal Server Error", message: err.message });
    } else {
      next(err);
    }
  });

  return { app, server };
}

export const appPromise = createServerApp();

// Only start the server if we're not on Vercel
if (!process.env.VERCEL && process.env.NODE_ENV !== "test") {
  appPromise.then(async ({ server }) => {
    const preferredPort = parseInt(process.env.PORT || "3000");
    const port = await findAvailablePort(preferredPort);
    if (port !== preferredPort) {
      console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
    }
    server.listen(port, () => {
      console.log(`Server running on http://localhost:${port}/`);
    });
  }).catch(console.error);
}

// Export app for Vercel
let cachedApp: any = null;

export default async (req: any, res: any) => {
  try {
    if (!cachedApp) {
      const { app } = await appPromise;
      cachedApp = app;
    }
    return cachedApp(req, res);
  } catch (error: any) {
    console.error("Vercel export error:", error);
    res.status(500).json({ error: "Server Initialization Error", details: error.message });
  }
};
