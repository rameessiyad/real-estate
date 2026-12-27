import { NextFunction, Request, Response } from "express";
import rateLimit from "express-rate-limit";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";

/** CSRF defence in depth: browsers always send Origin on cross-site writes. */
export function checkOrigin(req: Request, _res: Response, next: NextFunction) {
  const origin = req.headers.origin;
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && origin && origin !== env.frontendUrl) {
    return next(AppError.forbidden("Request origin not allowed"));
  }
  next();
}

const isOwnServer = (req: Request) =>
  req.method === "GET" && env.internalApiKey.length >= 16 && req.get("x-internal-key") === env.internalApiKey;

const limiter = (max: number, skipSuccessfulRequests = false) =>
  rateLimit({
    skip: isOwnServer,
    windowMs: env.rateLimit.windowMs,
    max,
    skipSuccessfulRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many requests. Please try again later.", error: "RATE_LIMITED" },
  });

export const globalLimiter = limiter(env.rateLimit.max);
/** Counts failed attempts only. */
export const authLimiter = limiter(20, true);
/** Contact requests and reports. */
export const messageLimiter = limiter(20);
export const uploadLimiter = limiter(60);
