import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { notifyUser } from "./notification.service";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";

export async function likeListing(userId: string, listingId: string) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) throw AppError.notFound("Listing not found");

  const existing = await prisma.like.findUnique({
    where: { userId_listingId: { userId, listingId } },
  });
  if (existing) throw AppError.conflict("You already liked this listing");

  const like = await prisma.like.create({ data: { userId, listingId } });

  if (listing.ownerId !== userId) {
    await notifyUser(listing.ownerId, "LISTING_LIKED", "New like", "Someone liked your listing");
  }

  return like;
}

export async function unlikeListing(userId: string, listingId: string) {
  await prisma.like
    .delete({ where: { userId_listingId: { userId, listingId } } })
    .catch(() => {
      throw AppError.notFound("Like not found");
    });
}

export async function getListingLikes(listingId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);

  const [likes, total] = await Promise.all([
    prisma.like.findMany({
      where: { listingId },
      include: { user: { include: { profile: true } } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.like.count({ where: { listingId } }),
  ]);

  return { likes, pagination: buildPaginationMeta(total, page, limit) };
}
