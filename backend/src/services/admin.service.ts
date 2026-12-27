import { Prisma } from "../types/prisma";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";
import { listingCard, publicUser } from "../utils/selects";
import { destroyListing } from "./listing.service";

const adminUser = {
  ...publicUser,
  email: true,
  role: true,
  status: true,
  provider: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

export async function getDashboardStats() {
  const [userCount, listingCount, publishedCount, pendingReports, draftCount, suspendedCount, recentUsers, recentListings, recentActions] =
    await Promise.all([
    prisma.user.count(),
    prisma.listing.count(),
    prisma.listing.count({ where: { status: "PUBLISHED" } }),
    prisma.report.count({ where: { status: "PENDING" } }),
    prisma.listing.count({ where: { status: "DRAFT" } }),
    prisma.listing.count({ where: { status: "SUSPENDED" } }),
    prisma.user.findMany({ select: adminUser, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.listing.findMany({
      select: { id: true, title: true, status: true, city: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.adminAction.findMany({
      select: { id: true, action: true, targetType: true, reason: true, createdAt: true, admin: { select: publicUser } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  return {
    userCount, listingCount, publishedCount, pendingReports, draftCount, suspendedCount,
    recentUsers, recentListings, recentActions,
  };
}

export async function getUsers(query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);
  const search = query.search ? String(query.search) : undefined;
  const contains = { contains: search, mode: "insensitive" as const };
  const where: Prisma.UserWhereInput = search
    ? { OR: [{ email: contains }, { profile: { username: contains } }] }
    : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: { ...adminUser, _count: { select: { listings: true } } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where }),
  ]);

  return { users, pagination: buildPaginationMeta(total, page, limit) };
}

export async function getUser(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      ...adminUser,
      profile: { select: { firstName: true, lastName: true, username: true, profileImage: true, phone: true, bio: true, location: true } },
      listings: { select: { id: true, title: true, status: true }, orderBy: { createdAt: "desc" }, take: 20 },
      _count: { select: { listings: true, reportsAgainst: true, reportsFiled: true } },
    },
  });
  if (!user) throw AppError.notFound("User not found");
  return user;
}

const audit = (adminId: string, action: string, targetType: string, targetId: string, reason?: string) =>
  prisma.adminAction.create({ data: { adminId, action, targetType, targetId, reason } });

export async function setUserStatus(
  adminId: string,
  userId: string,
  status: "ACTIVE" | "SUSPENDED",
  reason?: string,
) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (!user) throw AppError.notFound("User not found");
  if (status === "SUSPENDED" && (userId === adminId || user.role === "ADMIN")) {
    throw AppError.forbidden("Administrator accounts cannot be suspended");
  }

  const [updated] = await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { status }, select: adminUser }),
    audit(adminId, status === "SUSPENDED" ? "SUSPEND_USER" : "REACTIVATE_USER", "User", userId, reason),
    // Suspension signs the user out everywhere.
    ...(status === "SUSPENDED" ? [prisma.authSession.deleteMany({ where: { userId } })] : []),
  ]);
  return updated;
}

export async function getListings(query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);
  const contains = { contains: String(query.q ?? ""), mode: "insensitive" as const };
  const where: Prisma.ListingWhereInput = {
    status: query.status as Prisma.ListingWhereInput["status"],
    OR: query.q ? [{ title: contains }, { city: contains }] : undefined,
  };

  const [listings, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      select: { ...listingCard, owner: { select: { ...publicUser, email: true, status: true } } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.listing.count({ where }),
  ]);

  return { listings, pagination: buildPaginationMeta(total, page, limit) };
}

async function findListing(id: string) {
  const listing = await prisma.listing.findUnique({
    where: { id },
    select: { status: true, statusBeforeSuspension: true },
  });
  if (!listing) throw AppError.notFound("Listing not found");
  return listing;
}

export async function suspendListing(adminId: string, id: string, reason?: string) {
  const listing = await findListing(id);
  if (listing.status === "SUSPENDED") throw AppError.conflict("Listing is already suspended");

  await prisma.$transaction([
    prisma.listing.update({
      where: { id },
      data: { status: "SUSPENDED", statusBeforeSuspension: listing.status },
    }),
    audit(adminId, "SET_LISTING_SUSPENDED", "Listing", id, reason),
  ]);
  return { id, status: "SUSPENDED" };
}

export async function restoreListing(adminId: string, id: string) {
  const listing = await findListing(id);
  if (listing.status !== "SUSPENDED") throw AppError.conflict("Listing is not suspended");
  // Unknown history: return it to the owner as a draft rather than publishing it.
  const status = listing.statusBeforeSuspension ?? "DRAFT";

  await prisma.$transaction([
    prisma.listing.update({ where: { id }, data: { status, statusBeforeSuspension: null } }),
    audit(adminId, "RESTORE_LISTING", "Listing", id),
  ]);
  return { id, status };
}

export async function deleteListing(adminId: string, id: string, reason?: string) {
  await findListing(id);
  await destroyListing(id);
  await audit(adminId, "DELETE_LISTING", "Listing", id, reason);
}
