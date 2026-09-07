import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";

export async function addToWishlist(userId: string, listingId: string) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) throw AppError.notFound("Listing not found");

  const existing = await prisma.wishlist.findUnique({
    where: { userId_listingId: { userId, listingId } },
  });
  if (existing) throw AppError.conflict("Listing already in wishlist");

  return prisma.wishlist.create({ data: { userId, listingId } });
}

export async function removeFromWishlist(userId: string, listingId: string) {
  await prisma.wishlist
    .delete({ where: { userId_listingId: { userId, listingId } } })
    .catch(() => {
      throw AppError.notFound("Wishlist entry not found");
    });
}

export async function getMyWishlist(userId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);

  const [items, total] = await Promise.all([
    prisma.wishlist.findMany({
      where: { userId },
      include: { listing: { include: { images: true } } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.wishlist.count({ where: { userId } }),
  ]);

  return { items, pagination: buildPaginationMeta(total, page, limit) };
}
