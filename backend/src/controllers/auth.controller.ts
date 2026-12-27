import { Request, Response, NextFunction } from "express";
import * as authService from "../services/auth.service";
import { revokeByRefreshToken, revokeSession, rotateSession } from "../services/session.service";
import { sendCreated, sendSuccess } from "../utils/response";
import { clearAuthCookies, setAuthCookies } from "../utils/cookies";
import { verifyAccessToken } from "../utils/jwt";

// Tokens travel only in httpOnly cookies, never in response bodies.

export async function signup(req: Request, res: Response, next: NextFunction) {
  try {
    setAuthCookies(res, await authService.signup(req.body));
    return sendCreated(res, null, "Account created successfully");
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    setAuthCookies(res, await authService.login(req.body));
    return sendSuccess(res, null, "Logged in successfully");
  } catch (err) {
    next(err);
  }
}

export async function googleLogin(req: Request, res: Response, next: NextFunction) {
  try {
    setAuthCookies(res, await authService.googleLogin(req.body.credential));
    return sendSuccess(res, null, "Logged in successfully");
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    await revokeByRefreshToken(req.cookies?.refreshToken);
    try {
      const { sid } = verifyAccessToken(req.cookies?.accessToken);
      if (sid) await revokeSession(sid);
    } catch {
      // No usable access token.
    }
    clearAuthCookies(res);
    return sendSuccess(res, null, "Logged out successfully");
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await authService.getCurrentUser(req.user!.userId));
  } catch (err) {
    next(err);
  }
}

export async function refreshToken(req: Request, res: Response, next: NextFunction) {
  try {
    setAuthCookies(res, await rotateSession(req.cookies?.refreshToken));
    return sendSuccess(res, null, "Token refreshed");
  } catch (err) {
    // Only an actual auth failure ends the session, not a database outage.
    if ((err as { statusCode?: number }).statusCode === 401) clearAuthCookies(res);
    next(err);
  }
}

export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.changePassword(
      req.user!.userId,
      req.user!.sid,
      req.body.currentPassword,
      req.body.newPassword,
    );
    return sendSuccess(res, null, "Password changed successfully");
  } catch (err) {
    next(err);
  }
}
