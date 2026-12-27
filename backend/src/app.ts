import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import { env } from "./config/env";
import { prisma } from "./config/database";
import routes from "./routes";
import { checkOrigin, globalLimiter } from "./middleware/security.middleware";
import { notFoundHandler, errorHandler } from "./middleware/error.middleware";

export function createApp(): Application {
  const app = express();

  if (env.trustProxy) app.set("trust proxy", env.trustProxy);

  // Security headers
  app.use(helmet());

  // CORS - only allow the configured frontend origin, with credentials for cookies
  app.use(
    cors({
      origin: env.frontendUrl,
      credentials: true,
    })
  );

  // Logging (first, so rejected requests are logged too)
  app.use(morgan(env.isProd ? "combined" : "dev"));

  // Body / cookie parsing
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  // Health checks sit before the rate limiter so monitors are never throttled.
  // /health: the process is up. /health/ready: it can also reach the database.
  app.get("/health", (_req, res) => {
    res.status(200).json({ success: true, message: "OK" });
  });
  app.get("/health/ready", async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.status(200).json({ success: true, message: "OK" });
    } catch (error) {
      console.error("Readiness check failed:", error);
      res.status(503).json({ success: false, message: "Database unavailable", error: "NOT_READY" });
    }
  });

  app.use(globalLimiter);
  app.use(checkOrigin);

  // API routes
  app.use("/api", routes);

  // 404 + centralized error handling (must be registered last)
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
