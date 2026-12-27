import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { notifyUser } from "./notification.service";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";
import { imageFields, publicUser } from "../utils/selects";
import { searchable } from "../utils/visibility";
import { CreateContactInput } from "../validations/contact.validation";

const inquiry = {
  id: true,
  message: true,
  phone: true,
  status: true,
  createdAt: true,
  listing: {
    select: {
      id: true,
      title: true,
      city: true,
      price: true,
      listingType: true,
      status: true,
      images: { select: imageFields, orderBy: { order: "asc" as const }, take: 1 },
    },
  },
} as const;

export async function createContactRequest(senderId: string, input: CreateContactInput) {
  const listing = await prisma.listing.findFirst({
    where: { id: input.listingId, ...searchable },
    select: { ownerId: true },
  });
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
      phone: input.phone || null,
    },
    select: { id: true, status: true, createdAt: true },
  });

  await notifyUser(listing.ownerId, "CONTACT_REQUEST", "New contact request", "Someone is interested in your listing");
  return contact;
}

export async function getSentRequests(userId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);
  const where = { senderId: userId };
  const [items, total] = await Promise.all([
    prisma.contactRequest.findMany({
      where,
      select: { ...inquiry, receiver: { select: publicUser } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.contactRequest.count({ where }),
  ]);
  return { items, pagination: buildPaginationMeta(total, page, limit) };
}

export async function getReceivedRequests(userId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);
  const where = { receiverId: userId };
  const [items, total] = await Promise.all([
    prisma.contactRequest.findMany({
      where,
      // The sender chose to contact this owner, so their email is shared for the reply.
      select: { ...inquiry, sender: { select: { ...publicUser, email: true } } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.contactRequest.count({ where }),
  ]);
  return { items, pagination: buildPaginationMeta(total, page, limit) };
}

export async function updateStatus(id: string, userId: string, status: "READ" | "RESPONDED" | "CLOSED") {
  // 404 for anyone but the receiver, so ids can't be probed.
  const { count } = await prisma.contactRequest.updateMany({ where: { id, receiverId: userId }, data: { status } });
  if (!count) throw AppError.notFound("Contact request not found");
  return { id, status };
}
