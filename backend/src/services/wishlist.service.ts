import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";
import { listingCard } from "../utils/selects";
import { publiclyVisible } from "../utils/visibility";
import { notifyUser } from "./notification.service";

export async function addToWishlist(userId: string, listingId: string) {
  const listing = await prisma.listing.findFirst({
    where: { id: listingId, ...publiclyVisible },
    select: { ownerId: true },
  });
  if (!listing) throw AppError.notFound("Listing not found");

  const { count } = await prisma.wishlist.createMany({ data: { userId, listingId }, skipDuplicates: true });
  if (!count) throw AppError.conflict("Listing already in wishlist");

  if (listing.ownerId !== userId) {
    await notifyUser(listing.ownerId, "LISTING_WISHLISTED", "Listing saved", "Someone saved your listing");
  }
  return { listingId };
}

export async function removeFromWishlist(userId: string, listingId: string) {
  const { count } = await prisma.wishlist.deleteMany({ where: { userId, listingId } });
  if (!count) throw AppError.notFound("Wishlist entry not found");
}

/** Every saved id, so hearts are correct however long the list is. */
export async function getMyWishlistIds(userId: string) {
  const rows = await prisma.wishlist.findMany({ where: { userId }, select: { listingId: true } });
  return rows.map((row) => row.listingId);
}

export async function getMyWishlist(userId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);
  // Saved listings that were since unpublished or suspended are not returned.
  const where = { userId, listing: publiclyVisible };

  const [items, total] = await Promise.all([
    prisma.wishlist.findMany({
      where,
      select: { id: true, listingId: true, createdAt: true, listing: { select: listingCard } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.wishlist.count({ where }),
  ]);

  return { items, pagination: buildPaginationMeta(total, page, limit) };
}
