import { Prisma } from "../types/prisma";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import {
  CreateListingInput,
  ListingQuery,
  OwnerStatus,
  UpdateListingInput,
} from "../validations/listing.validation";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";
import { deleteFromCloudinary, isImage, uploadBufferToCloudinary } from "../utils/cloudinaryUpload";
import { imageFields, listingCard, listingFields, listingOwner, publicUser } from "../utils/selects";
import { publiclyVisible, searchable } from "../utils/visibility";

const MAX_IMAGES = 20;
const withDetail = {
  ...listingCard,
  features: { select: { id: true, name: true } },
} satisfies Prisma.ListingSelect;

const contains = (value: string) => ({ contains: value, mode: "insensitive" as const });

export async function create(ownerId: string, input: CreateListingInput) {
  const { features, ...data } = input;

  return prisma.listing.create({
    data: {
      ...data,
      ownerId,
      status: "DRAFT",
      features: features?.length ? { create: features.map((name) => ({ name })) } : undefined,
    },
    select: withDetail,
  });
}

export async function findMany(query: ListingQuery) {
  const { page, limit, skip } = getPaginationParams(query);
  const { q, city, state, minPrice, maxPrice, minArea, maxArea, bedrooms, bathrooms } = query;

  if (minPrice && maxPrice && minPrice > maxPrice) {
    throw AppError.badRequest("Minimum price cannot exceed maximum price", "VALIDATION_ERROR");
  }

  const where: Prisma.ListingWhereInput = {
    ...searchable,
    propertyType: query.propertyType,
    listingType: query.listingType,
    city: city ? contains(city) : undefined,
    state: state ? contains(state) : undefined,
    bedrooms: bedrooms ? { gte: bedrooms } : undefined,
    bathrooms: bathrooms ? { gte: bathrooms } : undefined,
    price: minPrice || maxPrice ? { gte: minPrice, lte: maxPrice } : undefined,
    area: minArea || maxArea ? { gte: minArea, lte: maxArea } : undefined,
    OR: q
      ? (["title", "description", "address", "city", "state"] as const).map((field) => ({
          [field]: contains(q),
        }))
      : undefined,
  };

  const direction = query.sortOrder ?? "desc";
  const sortBy = query.sortBy ?? "createdAt";

  const [listings, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      // A card needs the cover and the photo count, not every image.
      select: {
        ...listingCard,
        images: { ...listingCard.images, take: 1 },
        owner: { select: publicUser },
        _count: { select: { likes: true, images: true } },
      },
      // The id tiebreak keeps pagination stable.
      orderBy: [
        sortBy === "area" ? { area: { sort: direction, nulls: "last" } } : { [sortBy]: direction },
        { id: "asc" },
      ],
      skip,
      take: limit,
    }),
    prisma.listing.count({ where }),
  ]);

  return { listings, pagination: buildPaginationMeta(total, page, limit) };
}

export async function findById(id: string, viewer?: { userId: string; role: "USER" | "ADMIN" }) {
  // Drafts, archived and suspended listings are visible to their owner and admins only.
  const where: Prisma.ListingWhereInput =
    viewer?.role === "ADMIN"
      ? { id }
      : viewer
        ? { id, OR: [{ ownerId: viewer.userId }, publiclyVisible] }
        : { id, ...publiclyVisible };

  const listing = await prisma.listing.findFirst({
    where,
    select: {
      ...withDetail,
      owner: { select: listingOwner },
      _count: { select: { likes: true, wishlists: true } },
    },
  });
  if (!listing) throw AppError.notFound("Listing not found");

  let likedByMe = false;
  let wishlistedByMe = false;

  if (viewer) {
    const key = { userId_listingId: { userId: viewer.userId, listingId: id } };
    const [like, wishlist] = await Promise.all([
      prisma.like.findUnique({ where: key, select: { id: true } }),
      prisma.wishlist.findUnique({ where: key, select: { id: true } }),
    ]);
    likedByMe = Boolean(like);
    wishlistedByMe = Boolean(wishlist);
  }

  return { ...listing, likedByMe, wishlistedByMe };
}

export async function findMine(ownerId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);
  const where: Prisma.ListingWhereInput = {
    ownerId,
    status: query.status as Prisma.ListingWhereInput["status"],
    title: query.q ? contains(String(query.q)) : undefined,
  };
  const [listings, total] = await Promise.all([
    prisma.listing.findMany({ where, select: listingCard, orderBy: { updatedAt: "desc" }, skip, take: limit }),
    prisma.listing.count({ where }),
  ]);
  return { listings, pagination: buildPaginationMeta(total, page, limit) };
}

export async function update(id: string, ownerId: string, input: UpdateListingInput) {
  await assertOwnership(id, ownerId);
  const { features, ...data } = input;

  return prisma.listing.update({
    where: { id },
    data: {
      ...data,
      features: features ? { deleteMany: {}, create: features.map((name) => ({ name })) } : undefined,
    },
    select: withDetail,
  });
}

// What an owner may do from each status. SUSPENDED has no exits: only an admin lifts it.
const TRANSITIONS: Record<string, OwnerStatus[]> = {
  DRAFT: ["PUBLISHED", "ARCHIVED"],
  PUBLISHED: ["DRAFT", "SOLD", "RENTED", "ARCHIVED"],
  SOLD: ["PUBLISHED", "ARCHIVED"],
  RENTED: ["PUBLISHED", "ARCHIVED"],
  ARCHIVED: ["DRAFT", "PUBLISHED"],
  SUSPENDED: [],
};

export async function setStatus(id: string, ownerId: string, status: OwnerStatus) {
  const listing = await assertOwnership(id, ownerId);

  if (listing.status === "SUSPENDED") {
    throw AppError.forbidden("This listing has been suspended by a moderator", "LISTING_SUSPENDED");
  }
  if (listing.status !== status) {
    if (!TRANSITIONS[listing.status].includes(status)) {
      throw AppError.conflict(`A ${listing.status} listing cannot become ${status}`, "INVALID_STATUS");
    }
    if (status === "SOLD" && listing.listingType !== "SALE") {
      throw AppError.badRequest("Only listings for sale can be marked as sold");
    }
    if (status === "RENTED" && listing.listingType !== "RENT") {
      throw AppError.badRequest("Only rental listings can be marked as rented");
    }
    if (status === "PUBLISHED" && !(await prisma.listingImage.count({ where: { listingId: id } }))) {
      throw AppError.badRequest("Add at least one photo before publishing", "NO_IMAGES");
    }
  }

  // Conditional on the old status, so a concurrent suspension cannot be overwritten.
  const { count } = await prisma.listing.updateMany({ where: { id, status: listing.status }, data: { status } });
  if (!count) throw AppError.conflict("The listing changed. Please reload and try again.");

  return prisma.listing.findUniqueOrThrow({ where: { id }, select: listingFields });
}

export async function remove(id: string, ownerId: string) {
  await assertOwnership(id, ownerId);
  await destroyListing(id);
}

/** Deletes the row, then the images it left behind in Cloudinary. */
export async function destroyListing(id: string) {
  const images = await prisma.listingImage.findMany({ where: { listingId: id }, select: { publicId: true } });
  await prisma.listing.delete({ where: { id } });
  await deleteFromCloudinary(...images.map((image) => image.publicId));
}

export async function assertOwnership(listingId: string, ownerId: string) {
  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    select: { ownerId: true, status: true, listingType: true },
  });
  if (!listing) throw AppError.notFound("Listing not found");
  if (listing.ownerId !== ownerId) throw AppError.forbidden("You do not own this listing");
  return listing;
}

// ---- Images ----

export async function uploadImages(listingId: string, ownerId: string, files: Express.Multer.File[]) {
  await assertOwnership(listingId, ownerId);

  if (!files.every((file) => isImage(file.buffer))) {
    throw AppError.badRequest("Only JPG, PNG, and WEBP images are allowed");
  }
  const existing = await prisma.listingImage.aggregate({
    where: { listingId },
    _count: true,
    _max: { order: true },
  });
  if (existing._count + files.length > MAX_IMAGES) {
    throw AppError.badRequest(`A listing can have at most ${MAX_IMAGES} photos`, "TOO_MANY_IMAGES");
  }
  const start = (existing._max.order ?? -1) + 1;

  // Three at a time; if anything fails, nothing is left orphaned in Cloudinary.
  const uploaded: Array<{ url: string; publicId: string }> = [];
  try {
    for (let i = 0; i < files.length; i += 3) {
      const results = await Promise.allSettled(
        files.slice(i, i + 3).map((file) => uploadBufferToCloudinary(file.buffer)),
      );
      for (const result of results) if (result.status === "fulfilled") uploaded.push(result.value);
      const failed = results.find((result) => result.status === "rejected");
      if (failed) throw (failed as PromiseRejectedResult).reason;
    }

    return await prisma.$transaction(
      uploaded.map((image, index) =>
        prisma.listingImage.create({
          data: { listingId, ...image, order: start + index },
          select: imageFields,
        }),
      ),
    );
  } catch (error) {
    await deleteFromCloudinary(...uploaded.map((image) => image.publicId));
    throw error;
  }
}

export async function deleteImage(listingId: string, ownerId: string, imageId: string) {
  await assertOwnership(listingId, ownerId);

  const image = await prisma.listingImage.findFirst({
    where: { id: imageId, listingId },
    select: { publicId: true },
  });
  if (!image) throw AppError.notFound("Image not found");

  await prisma.listingImage.delete({ where: { id: imageId } });
  await deleteFromCloudinary(image.publicId);
}

export async function reorderImages(
  listingId: string,
  ownerId: string,
  order: Array<{ id: string; order: number }>,
) {
  await assertOwnership(listingId, ownerId);

  // Every id must belong to THIS listing, or other users' images could be changed.
  const ids = new Set(order.map((item) => item.id));
  const owned = await prisma.listingImage.count({ where: { listingId, id: { in: [...ids] } } });
  if (ids.size !== order.length || owned !== order.length) {
    throw AppError.badRequest("Images do not belong to this listing");
  }

  await prisma.$transaction(
    order.map((item) => prisma.listingImage.update({ where: { id: item.id }, data: { order: item.order } })),
  );
}
