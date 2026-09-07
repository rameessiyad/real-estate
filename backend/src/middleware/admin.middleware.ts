import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

/**
 * Restricts access to one or more roles. Must run after `authenticate`.
 * Usage: authorize("ADMIN")
 */
export function authorize(...roles: Array<"USER" | "ADMIN">) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(AppError.unauthorized());
    }
    if (!roles.includes(req.user.role)) {
      return next(AppError.forbidden("You do not have permission to perform this action"));
    }
    next();
  };
}
