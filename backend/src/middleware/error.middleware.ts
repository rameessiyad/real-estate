import { NextFunction, Request, Response } from "express";
import { Prisma } from "../types/prisma";
import { AppError } from "../utils/AppError";
import { env } from "../config/env";

export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

function isPrismaKnownRequestError(err: unknown): err is {
  code: string;
  meta?: {
    target?: string[] | string;
  };
} {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    typeof (err as { code: unknown }).code === "string"
  );
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: err.errorCode,
    });
  }

  // Handle Prisma errors
  if (isPrismaKnownRequestError(err)) {
    if (err.code === "P2002") {
      const target = err.meta?.target;

      return res.status(409).json({
        success: false,
        message: `A record with this ${
          Array.isArray(target) ? target.join(", ") : "value"
        } already exists`,
        error: "DUPLICATE_ENTRY",
      });
    }

    if (err.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Record not found",
        error: "NOT_FOUND",
      });
    }
  }

  console.error(err);

  let message = "Internal server error";

  if (!env.isProd && err instanceof Error) {
    message = err.message;
  }

  return res.status(500).json({
    success: false,
    message,
    error: "INTERNAL_SERVER_ERROR",
  });
}
