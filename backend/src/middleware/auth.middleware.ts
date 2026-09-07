import { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { AppError } from "../utils/AppError";

/**
 * Requires a valid access token (cookie `accessToken` or `Authorization: Bearer <token>`).
 * Populates req.user on success.
 */
export function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const bearer = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : undefined;

    const token = req.cookies?.accessToken ?? bearer;

    if (!token) {
      throw AppError.unauthorized("Authentication token missing");
    }

    req.user = verifyAccessToken(token);
    next();
  } catch (err) {
    next(AppError.unauthorized("Invalid or expired token"));
  }
}

/**
 * Populates req.user if a token is present, but does not fail the request
 * when it's absent. Useful for routes that behave differently for guests
 * vs logged-in users (e.g. showing "is liked by me" on a public listing).
 */
export function attachUserIfPresent(req: Request, _res: Response, next: NextFunction) {
  try {
    const bearer = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : undefined;
    const token = req.cookies?.accessToken ?? bearer;
    if (token) {
      req.user = verifyAccessToken(token);
    }
  } catch {
    // ignore invalid token for optional auth
  }
  next();
}
