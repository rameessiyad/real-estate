import { z } from "zod";

const email = z.string().trim().toLowerCase().email().max(254);
// bcrypt ignores anything past 72 bytes.
const newPassword = z.string().min(8, "Password must be at least 8 characters").max(72);
export const username = z
  .string()
  .trim()
  .min(3)
  .max(30)
  .regex(/^[a-zA-Z0-9_.]+$/, "Username can only contain letters, numbers, dots and underscores");

export const signupSchema = z.object({
  body: z.object({
    email,
    password: newPassword,
    firstName: z.string().trim().min(1).max(50),
    lastName: z.string().trim().min(1).max(50),
    username,
  }),
});

export const loginSchema = z.object({
  body: z.object({ email, password: z.string().min(1, "Password is required").max(200) }),
});

export const googleLoginSchema = z.object({
  body: z.object({ credential: z.string().min(1, "Missing Google credential").max(5000) }),
});

export const changePasswordSchema = z.object({
  body: z.object({ currentPassword: z.string().min(1).max(200), newPassword }),
});

export type SignupInput = z.infer<typeof signupSchema>["body"];
export type LoginInput = z.infer<typeof loginSchema>["body"];
