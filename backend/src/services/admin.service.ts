import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";

export async function getDashboardStats() {
  const [userCount, listingCount, publishedCount, pendingReports] = await Promise.all([
    prisma.user.count(),
    prisma.listing.count(),
    prisma.listing.count({ where: { status: "PUBLISHED" } }),
    prisma.report.count({ where: { status: "PENDING" } }),
  ]);

  return { userCount, listingCount, publishedCount, pendingReports };
}

export async function getUsers(query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);
  const search = query.search ? String(query.search) : undefined;

  const where = search
    ? {
        OR: [
          { email: { contains: search } },
          { profile: { username: { contains: search } } },
        ],
      }
    : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: { profile: true, _count: { select: { listings: true } } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where }),
  ]);

  return { users, pagination: buildPaginationMeta(total, page, limit) };
}

export async function setUserStatus(
  adminId: string,
  userId: string,
  status: "ACTIVE" | "SUSPENDED",
  reason?: string
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw AppError.notFound("User not found");

  const updated = await prisma.user.update({ where: { id: userId }, data: { status } });

  await logAdminAction(adminId, status === "SUSPENDED" ? "SUSPEND_USER" : "REACTIVATE_USER", "User", userId, reason);

  return updated;
}

export async function getListings(query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);
  const where = query.status ? { status: query.status as any } : {};

  const [listings, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      include: { owner: { include: { profile: true } }, images: true },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.listing.count({ where }),
  ]);

  return { listings, pagination: buildPaginationMeta(total, page, limit) };
}

export async function setListingStatus(
  adminId: string,
  listingId: string,
  status: "PUBLISHED" | "SUSPENDED" | "ARCHIVED",
  reason?: string
) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) throw AppError.notFound("Listing not found");

  const updated = await prisma.listing.update({ where: { id: listingId }, data: { status } });

  await logAdminAction(adminId, `SET_LISTING_${status}`, "Listing", listingId, reason);

  return updated;
}

export async function deleteListing(adminId: string, listingId: string, reason?: string) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) throw AppError.notFound("Listing not found");

  await prisma.listing.delete({ where: { id: listingId } });
  await logAdminAction(adminId, "DELETE_LISTING", "Listing", listingId, reason);
}

async function logAdminAction(
  adminId: string,
  action: string,
  targetType: string,
  targetId: string,
  reason?: string
) {
  return prisma.adminAction.create({
    data: { adminId, action, targetType, targetId, reason },
  });
}
