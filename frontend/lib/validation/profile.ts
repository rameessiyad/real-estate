import { z } from "zod";

export const profileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string(),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be 30 characters or fewer")
    .regex(/^[a-z0-9_.]+$/i, "Only letters, numbers, dots and underscores"),
  phone: z.string().optional().or(z.literal("")),
  bio: z
    .string()
    .max(280, "Bio must be under 280 characters")
    .optional()
    .or(z.literal("")),
});

export type ProfileValues = z.infer<typeof profileSchema>;
