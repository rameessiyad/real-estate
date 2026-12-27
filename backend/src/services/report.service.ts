import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { CreateReportInput } from "../validations/report.validation";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";
import { listingFields, publicUser } from "../utils/selects";
import { publiclyVisible } from "../utils/visibility";

export async function createReport(reporterId: string, input: CreateReportInput) {
  const { listingId, reportedUserId, reason, description } = input;

  if (listingId) {
    const listing = await prisma.listing.findFirst({
      where: { id: listingId, ...publiclyVisible },
      select: { ownerId: true },
    });
    if (!listing) throw AppError.notFound("Listing not found");
    if (listing.ownerId === reporterId) throw AppError.badRequest("You cannot report your own listing");
  }
  if (reportedUserId) {
    if (reportedUserId === reporterId) throw AppError.badRequest("You cannot report yourself");
    const user = await prisma.user.findUnique({ where: { id: reportedUserId }, select: { id: true } });
    if (!user) throw AppError.notFound("User not found");
  }

  const duplicate = await prisma.report.findFirst({
    where: {
      reporterId,
      listingId: listingId ?? null,
      reportedUserId: reportedUserId ?? null,
      status: { in: ["PENDING", "REVIEWING"] },
    },
    select: { id: true },
  });
  if (duplicate) throw AppError.conflict("You have already reported this");

  return prisma.report.create({
    data: { reporterId, listingId, reportedUserId, reason, description },
    select: { id: true, status: true, createdAt: true },
  });
}

// Admin-only: list all reports, optionally filtered by status
export async function getAllReports(query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);
  const where = query.status ? { status: query.status as "PENDING" } : {};
  const user = { select: { ...publicUser, email: true, status: true } };

  const [reports, total] = await Promise.all([
    prisma.report.findMany({
      where,
      include: { reporter: user, reportedUser: user, listing: { select: listingFields } },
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
  status: "PENDING" | "REVIEWING" | "RESOLVED" | "REJECTED",
) {
  const report = await prisma.report.findUnique({ where: { id }, select: { id: true } });
  if (!report) throw AppError.notFound("Report not found");

  const [updated] = await prisma.$transaction([
    prisma.report.update({ where: { id }, data: { status, reviewedBy: adminId, reviewedAt: new Date() } }),
    prisma.adminAction.create({
      data: { adminId, action: `SET_REPORT_${status}`, targetType: "Report", targetId: id },
    }),
  ]);
  return updated;
}
