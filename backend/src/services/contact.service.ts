import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { notifyUser } from "./notification.service";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";

interface CreateContactInput {
  listingId: string;
  message: string;
  phone?: string;
}

export async function createContactRequest(senderId: string, input: CreateContactInput) {
  const listing = await prisma.listing.findUnique({ where: { id: input.listingId } });
  if (!listing) throw AppError.notFound("Listing not found");
  if (listing.ownerId === senderId) {
    throw AppError.badRequest("You cannot contact yourself about your own listing");
  }

  const contact = await prisma.contactRequest.create({
    data: {
      senderId,
      receiverId: listing.ownerId,
      listingId: input.listingId,
      message: input.message,
      phone: input.phone,
    },
  });

  await notifyUser(listing.ownerId, "CONTACT_REQUEST", "New contact request", "Someone is interested in your listing");

  return contact;
}

export async function getSentRequests(userId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);
  const [items, total] = await Promise.all([
    prisma.contactRequest.findMany({
      where: { senderId: userId },
      include: { listing: true, receiver: { include: { profile: true } } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.contactRequest.count({ where: { senderId: userId } }),
  ]);
  return { items, pagination: buildPaginationMeta(total, page, limit) };
}

export async function getReceivedRequests(userId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);
  const [items, total] = await Promise.all([
    prisma.contactRequest.findMany({
      where: { receiverId: userId },
      include: { listing: true, sender: { include: { profile: true } } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.contactRequest.count({ where: { receiverId: userId } }),
  ]);
  return { items, pagination: buildPaginationMeta(total, page, limit) };
}

export async function updateStatus(id: string, userId: string, status: "READ" | "RESPONDED" | "CLOSED") {
  const contact = await prisma.contactRequest.findUnique({ where: { id } });
  if (!contact) throw AppError.notFound("Contact request not found");
  if (contact.receiverId !== userId) {
    throw AppError.forbidden("You cannot update this contact request");
  }
  return prisma.contactRequest.update({ where: { id }, data: { status } });
}
