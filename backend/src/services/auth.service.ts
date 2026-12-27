import { randomBytes } from "crypto";
import { prisma } from "../config/database";
import { hashPassword, comparePassword } from "../utils/password";
import { AppError } from "../utils/AppError";
import { SignupInput, LoginInput } from "../validations/auth.validation";
import { verifyGoogleToken } from "../lib/googleAuth";
import { selfUser } from "../utils/selects";
import { createSession } from "./session.service";

const invalidCredentials = () => AppError.unauthorized("Invalid email or password", "INVALID_CREDENTIALS");
const inactive = () => AppError.forbidden("This account is not active", "ACCOUNT_INACTIVE");
const insensitive = (value: string) => ({ equals: value, mode: "insensitive" as const });

// Compared against when there is no account, so timing doesn't reveal which emails exist.
const dummyHash = hashPassword(randomBytes(16).toString("hex"));

export async function signup(input: SignupInput) {
  if (await prisma.user.findFirst({ where: { email: insensitive(input.email) }, select: { id: true } })) {
    throw AppError.conflict("Email already in use", "EMAIL_TAKEN");
  }
  if (await prisma.profile.findFirst({ where: { username: insensitive(input.username) }, select: { id: true } })) {
    throw AppError.conflict("Username already taken", "USERNAME_TAKEN");
  }

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash: await hashPassword(input.password),
      profile: {
        create: { firstName: input.firstName, lastName: input.lastName, username: input.username },
      },
    },
    select: { id: true, role: true },
  });

  return createSession(user.id, user.role);
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findFirst({
    where: { email: insensitive(input.email) },
    select: { id: true, role: true, status: true, passwordHash: true },
  });

  const valid = await comparePassword(input.password, user?.passwordHash ?? (await dummyHash));
  if (!user?.passwordHash || !valid) throw invalidCredentials();
  if (user.status !== "ACTIVE") throw inactive();

  return createSession(user.id, user.role);
}

export async function googleLogin(idToken: string) {
  let google;
  try {
    google = await verifyGoogleToken(idToken);
  } catch {
    throw AppError.unauthorized("Google sign-in could not be verified", "GOOGLE_TOKEN_INVALID");
  }
  if (!google.emailVerified) {
    throw AppError.unauthorized("Google email is not verified", "GOOGLE_EMAIL_UNVERIFIED");
  }

  const select = { id: true, role: true, status: true } as const;
  let user = await prisma.user.findUnique({ where: { googleId: google.googleId }, select });

  if (!user) {
    const email = google.email.toLowerCase();
    // Never attach Google to an existing account by email alone: signup does not
    // verify email ownership, so that account may belong to someone else.
    if (await prisma.user.findFirst({ where: { email: insensitive(email) }, select: { id: true } })) {
      throw AppError.conflict(
        "An account with this email already exists. Log in with your password.",
        "ACCOUNT_EXISTS",
      );
    }

    user = await prisma.user.create({
      data: {
        email,
        provider: "GOOGLE",
        googleId: google.googleId,
        profile: {
          create: {
            firstName: google.firstName || email.split("@")[0],
            lastName: google.lastName,
            username: await uniqueUsername(google.firstName || email.split("@")[0]),
          },
        },
      },
      select,
    });
  }

  if (user.status !== "ACTIVE") throw inactive();
  return createSession(user.id, user.role);
}

async function uniqueUsername(seed: string) {
  const base = seed.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20) || "user";
  let candidate = base.length >= 3 ? base : `${base}user`;

  while (await prisma.profile.findFirst({ where: { username: insensitive(candidate) }, select: { id: true } })) {
    candidate = `${base}${randomBytes(3).toString("hex")}`;
  }
  return candidate;
}

export async function changePassword(userId: string, sid: string, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { passwordHash: true },
  });

  if (!user.passwordHash) {
    throw AppError.badRequest(
      "This account signed up with Google and has no password to change",
      "NO_PASSWORD_SET",
    );
  }
  // 400, not 401: the session is fine, so the client must not try to refresh.
  if (!(await comparePassword(currentPassword, user.passwordHash))) {
    throw AppError.badRequest("Current password is incorrect", "WRONG_PASSWORD");
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { passwordHash: await hashPassword(newPassword) } }),
    // Sign out every other device.
    prisma.authSession.deleteMany({ where: { userId, id: { not: sid } } }),
  ]);
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: selfUser });
  if (!user) throw AppError.notFound("User not found");
  return user;
}
