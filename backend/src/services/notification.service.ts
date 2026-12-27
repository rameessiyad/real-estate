import { NotificationType } from "../types/prisma";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";

/** Never fails the action that triggered it. */
export async function notifyUser(userId: string, type: NotificationType, title: string, message: string) {
  try {
    await prisma.notification.create({ data: { userId, type, title, message } });
  } catch (error) {
    console.error("Failed to create notification:", error);
  }
}

export async function getMyNotifications(userId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);

  const [items, total, unread] = await Promise.all([
    prisma.notification.findMany({ where: { userId }, skip, take: limit, orderBy: { createdAt: "desc" } }),
    prisma.notification.count({ where: { userId } }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ]);

  return { items, unread, pagination: buildPaginationMeta(total, page, limit) };
}

export async function markAsRead(userId: string, id: string) {
  const { count } = await prisma.notification.updateMany({ where: { id, userId }, data: { isRead: true } });
  if (!count) throw AppError.notFound("Notification not found");
}

export async function markAllAsRead(userId: string) {
  await prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } });
}
