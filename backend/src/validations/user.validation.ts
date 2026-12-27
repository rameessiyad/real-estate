import { z } from "zod";
import { username } from "./auth.validation";

const text = (max: number) => z.string().trim().max(max);

export const updateProfileSchema = z.object({
  body: z.object({
    firstName: text(50).min(1).optional(),
    // Some Google accounts have no last name.
    lastName: text(50).optional(),
    username: username.optional(),
    bio: text(500).optional(),
    phone: text(20)
      .regex(/^[0-9+()\-\s]*$/, "Enter a valid phone number")
      .optional(),
    location: text(120).optional(),
  }),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>["body"];
