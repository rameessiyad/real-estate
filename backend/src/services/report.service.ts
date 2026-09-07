import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { CreateReportInput } from "../validations/report.validation";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";

export async function createReport(reporterId: string, input: CreateReportInput) {
  if (input.listingId) {
    const listing = await prisma.listing.findUnique({ where: { id: input.listingId } });
    if (!listing) throw AppError.notFound("Listing not found");
  }
  if (input.reportedUserId) {
    const user = await prisma.user.findUnique({ where: { id: input.reportedUserId } });
    if (!user) throw AppError.notFound("User not found");
  }

  return prisma.report.create({
    data: {
      reporterId,
      listingId: input.listingId,
      reportedUserId: input.reportedUserId,
      reason: input.reason,
      description: input.description,
    },
  });
}

// Admin-only: list all reports, optionally filtered by status
export async function getAllReports(query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);
  const where = query.status ? { status: query.status as any } : {};

  const [reports, total] = await Promise.all([
    prisma.report.findMany({
      where,
      include: {
        reporter: { include: { profile: true } },
        reportedUser: { include: { profile: true } },
        listing: true,
      },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.report.count({ where }),
  ]);

  return { reports, pagination: buildPaginationMeta(total, page, limit) };
}

// Admin-only: resolve/reject/etc a report
export async function updateReportStatus(
  id: string,
  adminId: string,
  status: "PENDING" | "REVIEWING" | "RESOLVED" | "REJECTED"
) {
  const report = await prisma.report.findUnique({ where: { id } });
  if (!report) throw AppError.notFound("Report not found");

  return prisma.report.update({
    where: { id },
    data: { status, reviewedBy: adminId, reviewedAt: new Date() },
  });
}
