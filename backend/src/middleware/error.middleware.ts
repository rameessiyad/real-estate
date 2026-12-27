import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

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
  req: Request,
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

  // Body parser and upload errors are the client's fault.
  const { name, type, code, status } = (err ?? {}) as {
    name?: string;
    type?: string;
    code?: string;
    status?: number;
  };
  if (name === "MulterError") {
    const message =
      code === "LIMIT_FILE_SIZE"
        ? "Each image must be 10 MB or smaller"
        : code === "LIMIT_FILE_COUNT" || code === "LIMIT_UNEXPECTED_FILE"
          ? "Too many files"
          : "Invalid upload";
    return res.status(400).json({ success: false, message, error: "UPLOAD_ERROR" });
  }
  if (type && status && status < 500) {
    return res.status(status).json({ success: false, message: "Invalid request body", error: "BAD_REQUEST" });
  }

  // Details stay in the server log.
  console.error(`${req.method} ${req.path}`, err);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
    error: "INTERNAL_SERVER_ERROR",
  });
}
