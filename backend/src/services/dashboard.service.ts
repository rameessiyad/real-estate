import { prisma } from "../config/database";
import { listingCard, publicUser } from "../utils/selects";

export async function getUserDashboard(userId: string) {
  const [byStatus, savedCount, newInquiries, receivedCount, sentCount, unreadNotifications, recentListings, recentInquiries] =
    await Promise.all([
      prisma.listing.groupBy({ by: ["status"], where: { ownerId: userId }, _count: true }),
      prisma.wishlist.count({ where: { userId } }),
      prisma.contactRequest.count({ where: { receiverId: userId, status: "PENDING" } }),
      prisma.contactRequest.count({ where: { receiverId: userId } }),
      prisma.contactRequest.count({ where: { senderId: userId } }),
      prisma.notification.count({ where: { userId, isRead: false } }),
      prisma.listing.findMany({ where: { ownerId: userId }, select: listingCard, orderBy: { updatedAt: "desc" }, take: 4 }),
      prisma.contactRequest.findMany({
        where: { receiverId: userId },
        select: {
          id: true,
          message: true,
          status: true,
          createdAt: true,
          sender: { select: publicUser },
          listing: { select: { id: true, title: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
    ]);

  return {
    listings: Object.fromEntries(byStatus.map((row) => [row.status, row._count])),
    savedCount,
    newInquiries,
    receivedCount,
    sentCount,
    unreadNotifications,
    recentListings,
    recentInquiries,
  };
}
