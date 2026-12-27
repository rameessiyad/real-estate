import { z } from "zod";
import { pageQuery } from "./listing.validation";

export const moderationSchema = z.object({
  body: z.object({ reason: z.string().trim().max(500).optional() }).default({}),
});

export const adminUsersQuery = z.object({
  query: z.object({ search: z.string().trim().max(100).optional(), ...pageQuery }),
});

export const adminListingsQuery = z.object({
  query: z.object({
    status: z.enum(["DRAFT", "PUBLISHED", "SOLD", "RENTED", "ARCHIVED", "SUSPENDED"]).optional(),
    q: z.string().trim().max(100).optional(),
    ...pageQuery,
  }),
});

export const adminReportsQuery = z.object({
  query: z.object({ status: z.enum(["PENDING", "REVIEWING", "RESOLVED", "REJECTED"]).optional(), ...pageQuery }),
});
