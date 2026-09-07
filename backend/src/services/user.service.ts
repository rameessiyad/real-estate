import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { UpdateProfileInput } from "../validations/user.validation";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";

export async function getByUsername(username: string) {
  const profile = await prisma.profile.findUnique({
    where: { username },
    include: {
      user: {
        select: { id: true, email: true, createdAt: true },
      },
    },
  });
  if (!profile) throw AppError.notFound("User not found");

  const [followerCount, followingCount, listingCount] = await Promise.all([
    prisma.follow.count({ where: { followingId: profile.userId } }),
    prisma.follow.count({ where: { followerId: profile.userId } }),
    prisma.listing.count({ where: { ownerId: profile.userId, status: "PUBLISHED" } }),
  ]);

  return { ...profile, followerCount, followingCount, listingCount };
}

export async function updateMyProfile(userId: string, input: UpdateProfileInput) {
  return prisma.profile.update({
    where: { userId },
    data: input,
  });
}

export async function updateProfileImage(userId: string, imageUrl: string) {
  return prisma.profile.update({
    where: { userId },
    data: { profileImage: imageUrl },
  });
}

export async function getListingsForUser(username: string, query: Record<string, unknown>) {
  const profile = await prisma.profile.findUnique({ where: { username } });
  if (!profile) throw AppError.notFound("User not found");

  const { page, limit, skip } = getPaginationParams(query);

  const [listings, total] = await Promise.all([
    prisma.listing.findMany({
      where: { ownerId: profile.userId, status: "PUBLISHED" },
      include: { images: true },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.listing.count({ where: { ownerId: profile.userId, status: "PUBLISHED" } }),
  ]);

  return { listings, pagination: buildPaginationMeta(total, page, limit) };
}
