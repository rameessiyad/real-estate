import { Request, Response, NextFunction } from "express";
import * as authService from "../services/auth.service";
import { sendCreated, sendSuccess } from "../utils/response";
import { env } from "../config/env";

const cookieOptions = {
  httpOnly: true,
  secure: env.isProd,
  sameSite: "lax" as const,
};

export async function signup(req: Request, res: Response, next: NextFunction) {
  try {
    const tokens = await authService.signup(req.body);
    setAuthCookies(res, tokens);
    return sendCreated(res, tokens, "Account created successfully");
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const tokens = await authService.login(req.body);
    setAuthCookies(res, tokens);
    return sendSuccess(res, tokens, "Logged in successfully");
  } catch (err) {
    next(err);
  }
}

export async function googleLogin(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { credential } = req.body;
    const tokens = await authService.googleLogin(credential);
    setAuthCookies(res, tokens);
    return sendSuccess(res, tokens, "Logged in successfully");
  } catch (err) {
    next(err);
  }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);
  return sendSuccess(res, null, "Logged out successfully");
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await authService.getCurrentUser(req.user!.userId);
    return sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
}

export async function refreshToken(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const token = req.cookies?.refreshToken ?? req.body?.refreshToken;
    const tokens = await authService.refresh(token);
    setAuthCookies(res, tokens);
    return sendSuccess(res, tokens, "Token refreshed");
  } catch (err) {
    next(err);
  }
}

export async function changePassword(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await authService.changePassword(
      req.user!.userId,
      req.body.currentPassword,
      req.body.newPassword,
    );
    return sendSuccess(res, null, "Password changed successfully");
  } catch (err) {
    next(err);
  }
}

function setAuthCookies(
  res: Response,
  tokens: { accessToken: string; refreshToken: string },
) {
  res.cookie("accessToken", tokens.accessToken, cookieOptions);
  res.cookie("refreshToken", tokens.refreshToken, cookieOptions);
}
