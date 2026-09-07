import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import { env } from "./config/env";
import routes from "./routes";
import { notFoundHandler, errorHandler } from "./middleware/error.middleware";

export function createApp(): Application {
  const app = express();

  // Security headers
  app.use(helmet());

  // CORS - only allow the configured frontend origin, with credentials for cookies
  app.use(
    cors({
      origin: env.frontendUrl,
      credentials: true,
    })
  );

  // Body / cookie parsing
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(cookieParser());

  // Logging
  app.use(morgan(env.isProd ? "combined" : "dev"));

  // Basic rate limiting (tune per-route limits later, e.g. stricter on /auth)
  app.use(
    rateLimit({
      windowMs: env.rateLimit.windowMs,
      max: env.rateLimit.max,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  // Health check
  app.get("/health", (_req, res) => {
    res.status(200).json({ success: true, message: "OK" });
  });

  // API routes
  app.use("/api", routes);

  // 404 + centralized error handling (must be registered last)
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
