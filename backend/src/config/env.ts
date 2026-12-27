import dotenv from "dotenv";

dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const isProd = process.env.NODE_ENV === "production";

/** "15m", "7d", "900" -> milliseconds. */
function durationMs(value: string): number {
  const match = /^(\d+)\s*([smhd])?$/.exec(value.trim());
  if (!match) throw new Error(`Invalid duration: ${value}`);
  const unit = { s: 1, m: 60, h: 3600, d: 86400 }[(match[2] ?? "s") as "s"];
  return Number(match[1]) * unit * 1000;
}

const accessSecret = required("JWT_SECRET");
const refreshSecret = required("JWT_REFRESH_SECRET");
if (isProd && (accessSecret.length < 32 || refreshSecret.length < 32 || accessSecret === refreshSecret)) {
  throw new Error("In production, JWT secrets must be different and at least 32 characters long");
}

if (isProd) required("FRONTEND_URL");

const trustProxy = Number(process.env.TRUST_PROXY ?? 0);
if (!Number.isInteger(trustProxy) || trustProxy < 0) throw new Error("TRUST_PROXY must be a whole number");

const refreshExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN ?? "7d";
const sameSite = (process.env.COOKIE_SAMESITE ?? "lax") as "lax" | "strict" | "none";

export const env = {
  port: Number(process.env.PORT ?? 5000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProd,

  databaseUrl: required("DATABASE_URL"),

  jwt: {
    accessSecret,
    refreshSecret,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? "15m",
    refreshExpiresIn,
    refreshMs: durationMs(refreshExpiresIn),
  },

  // No trailing slash, so it compares equal to the Origin header.
  frontendUrl: (process.env.FRONTEND_URL ?? "http://localhost:3000").replace(/\/+$/, ""),
  cookieSameSite: sameSite,
  /** Number of reverse proxies in front of the API (needed for correct rate limiting). */
  trustProxy,
  /** Lets the site's own server rendering read public data without being rate limited. */
  internalApiKey: process.env.INTERNAL_API_KEY ?? "",

  googleClientId: required("GOOGLE_CLIENT_ID"),

  cloudinary: {
    cloudName: required("CLOUDINARY_CLOUD_NAME"),
    apiKey: required("CLOUDINARY_API_KEY"),
    apiSecret: required("CLOUDINARY_API_SECRET"),
  },

  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 15 * 60 * 1000),
    max: Number(process.env.RATE_LIMIT_MAX ?? 600),
  },
};
