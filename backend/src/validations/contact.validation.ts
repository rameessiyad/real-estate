import { z } from "zod";

export const createContactSchema = z.object({
  body: z.object({
    listingId: z.string().uuid(),
    message: z.string().trim().min(1, "Message is required").max(1000),
    phone: z.string().trim().max(20).optional(),
  }),
});

export const updateContactSchema = z.object({
  body: z.object({ status: z.enum(["READ", "RESPONDED", "CLOSED"]) }),
});

export type CreateContactInput = z.infer<typeof createContactSchema>["body"];
