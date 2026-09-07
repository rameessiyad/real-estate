import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { notifyUser } from "./notification.service";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";

export async function followUser(followerId: string, followingId: string) {
  if (followerId === followingId) {
    throw AppError.badRequest("You cannot follow yourself");
  }

  const targetUser = await prisma.user.findUnique({ where: { id: followingId } });
  if (!targetUser) throw AppError.notFound("User not found");

  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId, followingId } },
  });
  if (existing) throw AppError.conflict("You are already following this user");

  const follow = await prisma.follow.create({ data: { followerId, followingId } });

  await notifyUser(followingId, "NEW_FOLLOWER", "New follower", "You have a new follower");

  return follow;
}

export async function unfollowUser(followerId: string, followingId: string) {
  await prisma.follow
    .delete({ where: { followerId_followingId: { followerId, followingId } } })
    .catch(() => {
      throw AppError.notFound("You are not following this user");
    });
}

export async function getFollowers(userId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);

  const [rows, total] = await Promise.all([
    prisma.follow.findMany({
      where: { followingId: userId },
      include: { follower: { include: { profile: true } } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.follow.count({ where: { followingId: userId } }),
  ]);

  return { followers: rows.map((r) => r.follower), pagination: buildPaginationMeta(total, page, limit) };
}

export async function getFollowing(userId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);

  const [rows, total] = await Promise.all([
    prisma.follow.findMany({
      where: { followerId: userId },
      include: { following: { include: { profile: true } } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.follow.count({ where: { followerId: userId } }),
  ]);

  return { following: rows.map((r) => r.following), pagination: buildPaginationMeta(total, page, limit) };
}
