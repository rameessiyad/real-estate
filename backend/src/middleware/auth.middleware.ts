import { NextFunction, Request, Response } from "express";
import { prisma } from "../config/database";
import { verifyAccessToken } from "../utils/jwt";
import { AppError } from "../utils/AppError";

function readToken(req: Request): string | undefined {
  const bearer = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : undefined;
  return req.cookies?.accessToken ?? bearer;
}

// TOKEN_EXPIRED tells the client a refresh is worth trying; NO_SESSION does not.
const stale = () => AppError.unauthorized("Invalid or expired token", "TOKEN_EXPIRED");

/** Checks the token AND that its session and account are still active. */
async function resolveUser(token: string) {
  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw stale();
  }
  if (!payload.sid) throw stale();

  const session = await prisma.authSession.findFirst({
    where: { id: payload.sid, userId: payload.userId, expiresAt: { gt: new Date() } },
    select: { user: { select: { role: true, status: true } } },
  });
  if (!session || session.user.status !== "ACTIVE") throw stale();

  // Role comes from the database, so a demotion applies immediately.
  return { userId: payload.userId, sid: payload.sid, role: session.user.role };
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = readToken(req);
    if (!token) throw AppError.unauthorized("Please log in to continue", "NO_SESSION");
    req.user = await resolveUser(token);
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * For public routes that personalise the response. Guests pass through; a stale
 * token gets a 401 so the client refreshes rather than being treated as a guest.
 */
export async function attachUserIfPresent(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = readToken(req);
    if (token) req.user = await resolveUser(token);
    next();
  } catch (err) {
    next(err);
  }
}
