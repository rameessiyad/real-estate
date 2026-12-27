import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { notifyUser } from "./notification.service";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";
import { publicUser } from "../utils/selects";

const active = { status: "ACTIVE" as const };

async function assertActiveUser(id: string) {
  if (!(await prisma.user.findFirst({ where: { id, ...active }, select: { id: true } }))) {
    throw AppError.notFound("User not found");
  }
}

export async function followUser(followerId: string, followingId: string) {
  if (followerId === followingId) throw AppError.badRequest("You cannot follow yourself");
  await assertActiveUser(followingId);

  const { count } = await prisma.follow.createMany({ data: { followerId, followingId }, skipDuplicates: true });
  if (!count) throw AppError.conflict("You are already following this user");

  await notifyUser(followingId, "NEW_FOLLOWER", "New follower", "You have a new follower");
  return { followingId };
}

export async function unfollowUser(followerId: string, followingId: string) {
  const { count } = await prisma.follow.deleteMany({ where: { followerId, followingId } });
  if (!count) throw AppError.notFound("You are not following this user");
}

export async function getFollowers(userId: string, query: Record<string, unknown>) {
  await assertActiveUser(userId);
  const { page, limit, skip } = getPaginationParams(query);
  const where = { followingId: userId, follower: active };

  const [rows, total] = await Promise.all([
    prisma.follow.findMany({
      where,
      select: { follower: { select: publicUser } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.follow.count({ where }),
  ]);

  return { followers: rows.map((r) => r.follower), pagination: buildPaginationMeta(total, page, limit) };
}

export async function getFollowing(userId: string, query: Record<string, unknown>) {
  await assertActiveUser(userId);
  const { page, limit, skip } = getPaginationParams(query);
  const where = { followerId: userId, following: active };

  const [rows, total] = await Promise.all([
    prisma.follow.findMany({
      where,
      select: { following: { select: publicUser } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.follow.count({ where }),
  ]);

  return { following: rows.map((r) => r.following), pagination: buildPaginationMeta(total, page, limit) };
}
