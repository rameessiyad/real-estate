import { z } from "zod";

const reportReasonEnum = z.enum([
  "SPAM",
  "FAKE_LISTING",
  "SCAM",
  "INAPPROPRIATE_CONTENT",
  "WRONG_INFORMATION",
  "OTHER",
]);

export const createReportSchema = z.object({
  body: z
    .object({
      listingId: z.string().uuid().optional(),
      reportedUserId: z.string().uuid().optional(),
      reason: reportReasonEnum,
      description: z.string().max(1000).optional(),
    })
    .refine((data) => data.listingId || data.reportedUserId, {
      message: "Either listingId or reportedUserId must be provided",
    }),
});

export const updateReportSchema = z.object({
  body: z.object({
    status: z.enum(["PENDING", "REVIEWING", "RESOLVED", "REJECTED"]),
  }),
});

export type CreateReportInput = z.infer<typeof createReportSchema>["body"];
