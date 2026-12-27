import jwt, { SignOptions } from "jsonwebtoken";
import { randomUUID } from "crypto";
import { env } from "../config/env";

export interface JwtPayload {
  userId: string;
  role: "USER" | "ADMIN";
  /** AuthSession id; revoking the session invalidates the token. */
  sid: string;
}

function sign(payload: JwtPayload, secret: string, expiresIn: string) {
  const options: SignOptions = {
    algorithm: "HS256",
    expiresIn: expiresIn as SignOptions["expiresIn"],
    jwtid: randomUUID(),
  };
  return jwt.sign({ userId: payload.userId, role: payload.role, sid: payload.sid }, secret, options);
}

export const signAccessToken = (p: JwtPayload) => sign(p, env.jwt.accessSecret, env.jwt.accessExpiresIn);
export const signRefreshToken = (p: JwtPayload) => sign(p, env.jwt.refreshSecret, env.jwt.refreshExpiresIn);

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwt.accessSecret, { algorithms: ["HS256"] }) as JwtPayload;
}

export function verifyRefreshToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwt.refreshSecret, { algorithms: ["HS256"] }) as JwtPayload;
}
