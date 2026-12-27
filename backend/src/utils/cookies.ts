import { CookieOptions, Response } from "express";
import { env } from "../config/env";

const base: CookieOptions = {
  httpOnly: true,
  secure: env.isProd || env.cookieSameSite === "none",
  sameSite: env.cookieSameSite,
};
// The refresh token is only ever sent to the auth endpoints.
const access: CookieOptions = { ...base, path: "/" };
const refresh: CookieOptions = { ...base, path: "/api/auth" };

export function setAuthCookies(res: Response, tokens: { accessToken: string; refreshToken?: string }) {
  // The access cookie outlives its JWT on purpose: an expired token tells the
  // client to refresh, instead of looking like a signed-out visitor.
  res.cookie("accessToken", tokens.accessToken, { ...access, maxAge: env.jwt.refreshMs });
  if (tokens.refreshToken) {
    res.cookie("refreshToken", tokens.refreshToken, { ...refresh, maxAge: env.jwt.refreshMs });
  }
}

export function clearAuthCookies(res: Response) {
  res.clearCookie("accessToken", access);
  res.clearCookie("refreshToken", refresh);
  res.clearCookie("refreshToken", access); // cookie set by earlier versions
}
