import { Prisma } from "../types/prisma";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import {
  CreateListingInput,
  UpdateListingInput,
} from "../validations/listing.validation";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";
import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
} from "../utils/cloudinaryUpload";

export async function create(ownerId: string, input: CreateListingInput) {
  const { features, ...data } = input;

  return prisma.listing.create({
    data: {
      ...data,
      ownerId,
      status: "DRAFT",
      features: features?.length
        ? { create: features.map((name) => ({ name })) }
        : undefined,
    },
    include: { images: true, features: true },
  });
}

export async function findMany(query: Record<string, unknown>) {
  const { page, limit, skip } = getPaginationParams(query);

  const where: Prisma.ListingWhereInput = {
    status: "PUBLISHED",
  };

  if (query.city) where.city = { equals: String(query.city) };
  if (query.state) where.state = { equals: String(query.state) };
  if (query.propertyType) where.propertyType = query.propertyType as any;
  if (query.listingType) where.listingType = query.listingType as any;
  if (query.bedrooms) where.bedrooms = { gte: Number(query.bedrooms) };
  if (query.bathrooms) where.bathrooms = { gte: Number(query.bathrooms) };
  if (query.minPrice || query.maxPrice) {
    where.price = {
      ...(query.minPrice ? { gte: Number(query.minPrice) } : {}),
      ...(query.maxPrice ? { lte: Number(query.maxPrice) } : {}),
    };
  }

  const sortBy = (query.sortBy as string) ?? "createdAt";
  const sortOrder = (query.sortOrder as "asc" | "desc") ?? "desc";

  const [listings, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      include: {
        images: { orderBy: { order: "asc" } },
        owner: { include: { profile: true } },
        _count: { select: { likes: true } },
      },
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit,
    }),
    prisma.listing.count({ where }),
  ]);

  return { listings, pagination: buildPaginationMeta(total, page, limit) };
}

export async function findById(id: string, currentUserId?: string) {
  const listing = await prisma.listing.findUnique({
    where: { id },
    include: {
      images: { orderBy: { order: "asc" } },
      features: true,
      owner: { include: { profile: true } },
      _count: { select: { likes: true, wishlists: true } },
    },
  });

  if (!listing) throw AppError.notFound("Listing not found");

  let likedByMe = false;
  let wishlistedByMe = false;

  if (currentUserId) {
    const [like, wishlist] = await Promise.all([
      prisma.like.findUnique({
        where: { userId_listingId: { userId: currentUserId, listingId: id } },
      }),
      prisma.wishlist.findUnique({
        where: { userId_listingId: { userId: currentUserId, listingId: id } },
      }),
    ]);
    likedByMe = Boolean(like);
    wishlistedByMe = Boolean(wishlist);
  }

  return { ...listing, likedByMe, wishlistedByMe };
}

export async function update(
  id: string,
  ownerId: string,
  input: UpdateListingInput,
) {
  await assertOwnership(id, ownerId);
  const { features, ...data } = input;
  return prisma.listing.update({
    where: { id },
    data,
    include: { images: true, features: true },
  });
}

export async function publish(id: string, ownerId: string) {
  await assertOwnership(id, ownerId);
  return prisma.listing.update({
    where: { id },
    data: { status: "PUBLISHED" },
  });
}

export async function remove(id: string, ownerId: string) {
  await assertOwnership(id, ownerId);

  const images = await prisma.listingImage.findMany({
    where: { listingId: id },
    select: { publicId: true },
  });

  await Promise.all(
    images
      .filter((img) => img.publicId)
      .map((img) => deleteFromCloudinary(img.publicId!)),
  );

  await prisma.listing.delete({ where: { id } });
}

async function assertOwnership(listingId: string, ownerId: string) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) throw AppError.notFound("Listing not found");
  if (listing.ownerId !== ownerId) {
    throw AppError.forbidden("You do not own this listing");
  }
  return listing;
}

export async function uploadImages(
  listingId: string,
  ownerId: string,
  files: Express.Multer.File[],
) {
  await assertOwnership(listingId, ownerId);

  const existingCount = await prisma.listingImage.count({
    where: { listingId },
  });

  const uploaded = await Promise.all(
    files.map((file) => uploadBufferToCloudinary(file.buffer)),
  );

  const created = await prisma.$transaction(
    uploaded.map(({ url, publicId }, index) =>
      prisma.listingImage.create({
        data: {
          listingId,
          url,
          publicId,
          order: existingCount + index,
        },
      }),
    ),
  );

  return created;
}

export async function deleteImage(
  listingId: string,
  ownerId: string,
  imageId: string,
) {
  await assertOwnership(listingId, ownerId);

  const image = await prisma.listingImage.findUnique({
    where: { id: imageId },
  });
  if (!image || image.listingId !== listingId) {
    throw AppError.notFound("Image not found");
  }

  if (image.publicId) {
    await deleteFromCloudinary(image.publicId);
  }

  await prisma.listingImage.delete({ where: { id: imageId } });
}

export async function reorderImages(
  listingId: string,
  ownerId: string,
  order: Array<{ id: string; order: number }>,
) {
  await assertOwnership(listingId, ownerId);

  await prisma.$transaction(
    order.map((item) =>
      prisma.listingImage.update({
        where: { id: item.id },
        data: { order: item.order },
      }),
    ),
  );
}
