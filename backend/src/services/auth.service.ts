import { prisma } from "../config/database";
import { hashPassword, comparePassword } from "../utils/password";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";
import { AppError } from "../utils/AppError";
import { SignupInput, LoginInput } from "../validations/auth.validation";
import { verifyGoogleToken } from "../lib/googleAuth";

export async function signup(input: SignupInput) {
  const existingEmail = await prisma.user.findUnique({
    where: { email: input.email },
  });
  if (existingEmail) {
    throw AppError.conflict("Email already in use", "EMAIL_TAKEN");
  }

  const existingUsername = await prisma.profile.findUnique({
    where: { username: input.username },
  });
  if (existingUsername) {
    throw AppError.conflict("Username already taken", "USERNAME_TAKEN");
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      profile: {
        create: {
          firstName: input.firstName,
          lastName: input.lastName,
          username: input.username,
        },
      },
    },
    include: { profile: true },
  });

  return issueTokens(user.id, user.role);
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: { profile: true },
  });

  if (!user || !user.passwordHash) {
    // no account, or a Google-only account with no password to check
    throw AppError.unauthorized(
      "Invalid email or password",
      "INVALID_CREDENTIALS",
    );
  }
  if (user.status !== "ACTIVE") {
    throw AppError.forbidden("This account is not active", "ACCOUNT_INACTIVE");
  }

  const isValid = await comparePassword(input.password, user.passwordHash);
  if (!isValid) {
    throw AppError.unauthorized(
      "Invalid email or password",
      "INVALID_CREDENTIALS",
    );
  }

  return issueTokens(user.id, user.role);
}

export async function refresh(refreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw AppError.unauthorized("Invalid or expired refresh token");
  }

  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user || user.status !== "ACTIVE") {
    throw AppError.unauthorized("User no longer active");
  }

  return issueTokens(user.id, user.role);
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

  if (!user.passwordHash) {
    throw AppError.badRequest(
      "This account signed up with Google and has no password to change",
      "NO_PASSWORD_SET",
    );
  }

  const isValid = await comparePassword(currentPassword, user.passwordHash);
  if (!isValid) {
    throw AppError.unauthorized("Current password is incorrect");
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { profile: true },
  });
  if (!user) throw AppError.notFound("User not found");
  return user;
}

function issueTokens(userId: string, role: "USER" | "ADMIN") {
  const payload = { userId, role };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

export async function googleLogin(idToken: string) {
  const profile = await verifyGoogleToken(idToken);

  if (!profile.emailVerified) {
    throw AppError.unauthorized(
      "Google email is not verified",
      "GOOGLE_EMAIL_UNVERIFIED",
    );
  }

  let user = await prisma.user.findUnique({ where: { email: profile.email } });

  if (!user) {
    const username = await generateUniqueUsername(
      profile.email,
      profile.firstName,
    );

    user = await prisma.user.create({
      data: {
        email: profile.email,
        provider: "GOOGLE",
        googleId: profile.googleId,
        profile: {
          create: {
            firstName: profile.firstName,
            lastName: profile.lastName,
            username,
          },
        },
      },
    });
  } else if (!user.googleId) {
    // existing credentials-based account linking Google for the first time
    user = await prisma.user.update({
      where: { id: user.id },
      data: { googleId: profile.googleId },
    });
  }

  if (user.status !== "ACTIVE") {
    throw AppError.forbidden("This account is not active", "ACCOUNT_INACTIVE");
  }

  return issueTokens(user.id, user.role);
}

async function generateUniqueUsername(email: string, firstName: string) {
  const base =
    (firstName || email.split("@")[0])
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 20) || "user";

  let username = base;
  let suffix = 0;

  // Loop until we find a username that isn't taken
  while (await prisma.profile.findUnique({ where: { username } })) {
    suffix += 1;
    username = `${base}${suffix}`;
  }

  return username;
}
