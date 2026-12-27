import { createHash, randomUUID } from "crypto";
import { prisma } from "../config/database";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt";

/** Two tabs can refresh at once; the just-replaced token stays usable briefly. */
const ROTATION_GRACE_MS = 30_000;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");
const expiry = () => new Date(Date.now() + env.jwt.refreshMs);
const expired = () => AppError.unauthorized("Your session has expired. Please log in again.", "SESSION_EXPIRED");

export async function createSession(userId: string, role: "USER" | "ADMIN") {
  const sid = randomUUID();
  const payload = { userId, role, sid };
  const refreshToken = signRefreshToken(payload);

  await prisma.$transaction([
    prisma.authSession.deleteMany({ where: { userId, expiresAt: { lt: new Date() } } }),
    prisma.authSession.create({
      data: { id: sid, userId, tokenHash: hash(refreshToken), expiresAt: expiry() },
    }),
  ]);

  return { accessToken: signAccessToken(payload), refreshToken };
}

export async function rotateSession(token: string | undefined) {
  if (!token) throw expired();
  let sid: string;
  try {
    sid = verifyRefreshToken(token).sid;
  } catch {
    throw expired();
  }
  if (!sid) throw expired();

  const session = await prisma.authSession.findUnique({
    where: { id: sid },
    include: { user: { select: { id: true, role: true, status: true } } },
  });
  if (!session || session.expiresAt < new Date() || session.user.status !== "ACTIVE") throw expired();

  const payload = { userId: session.user.id, role: session.user.role, sid };
  const presented = hash(token);

  if (presented === session.tokenHash) {
    const refreshToken = signRefreshToken(payload);
    const { count } = await prisma.authSession.updateMany({
      where: { id: sid, tokenHash: presented },
      data: {
        tokenHash: hash(refreshToken),
        previousTokenHash: presented,
        rotatedAt: new Date(),
        expiresAt: expiry(),
      },
    });
    // count 0: a parallel request rotated first; it delivers the new cookie.
    return { accessToken: signAccessToken(payload), refreshToken: count ? refreshToken : undefined };
  }

  if (presented === session.previousTokenHash && Date.now() - session.rotatedAt.getTime() < ROTATION_GRACE_MS) {
    return { accessToken: signAccessToken(payload), refreshToken: undefined };
  }

  // An old refresh token was replayed: assume it was stolen and end the session.
  await revokeSession(sid);
  throw expired();
}

export async function revokeSession(sid: string) {
  await prisma.authSession.deleteMany({ where: { id: sid } });
}

/** Best-effort logout from whichever token the client still holds. */
export async function revokeByRefreshToken(token: string | undefined) {
  if (!token) return;
  try {
    const { sid } = verifyRefreshToken(token);
    if (sid) await revokeSession(sid);
  } catch {
    // Already unusable.
  }
}
