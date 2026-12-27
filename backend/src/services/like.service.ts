import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { notifyUser } from "./notification.service";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";
import { publicUser } from "../utils/selects";
import { publiclyVisible } from "../utils/visibility";

async function visibleListing(id: string) {
  const listing = await prisma.listing.findFirst({ where: { id, ...publiclyVisible }, select: { ownerId: true } });
  if (!listing) throw AppError.notFound("Listing not found");
  return listing;
}

export async function likeListing(userId: string, listingId: string) {
  const listing = await visibleListing(listingId);

  const { count } = await prisma.like.createMany({ data: { userId, listingId }, skipDuplicates: true });
  if (!count) throw AppError.conflict("You already liked this listing");

  if (listing.ownerId !== userId) {
    await notifyUser(listing.ownerId, "LISTING_LIKED", "New like", "Someone liked your listing");
  }
  return { listingId };
}

export async function unlikeListing(userId: string, listingId: string) {
  const { count } = await prisma.like.deleteMany({ where: { userId, listingId } });
  if (!count) throw AppError.notFound("Like not found");
}

export async function getListingLikes(listingId: string, query: Record<string, unknown>) {
  await visibleListing(listingId);
  const { page, limit, skip } = getPaginationParams(query);
  const where = { listingId, user: { status: "ACTIVE" as const } };

  const [likes, total] = await Promise.all([
    prisma.like.findMany({
      where,
      select: { id: true, createdAt: true, user: { select: publicUser } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.like.count({ where }),
  ]);

  return { likes, pagination: buildPaginationMeta(total, page, limit) };
}
