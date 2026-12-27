import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { UpdateProfileInput } from "../validations/user.validation";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination";
import { listingCard, selfUser } from "../utils/selects";
import { searchable } from "../utils/visibility";
import { deleteFromCloudinary, isImage, uploadBufferToCloudinary } from "../utils/cloudinaryUpload";

const insensitive = (value: string) => ({ equals: value, mode: "insensitive" as const });

async function findPublicProfile(username: string) {
  const profile = await prisma.profile.findFirst({
    where: { username: insensitive(username), user: { status: "ACTIVE" } },
    // No email or phone on public profiles.
    select: {
      userId: true,
      username: true,
      firstName: true,
      lastName: true,
      bio: true,
      location: true,
      profileImage: true,
      createdAt: true,
    },
  });
  if (!profile) throw AppError.notFound("User not found");
  return profile;
}

export async function getByUsername(username: string) {
  const profile = await findPublicProfile(username);
  const [followerCount, followingCount, listingCount] = await Promise.all([
    prisma.follow.count({ where: { followingId: profile.userId } }),
    prisma.follow.count({ where: { followerId: profile.userId } }),
    prisma.listing.count({ where: { ...searchable, ownerId: profile.userId } }),
  ]);

  return { ...profile, followerCount, followingCount, listingCount };
}

const ownProfile = async (userId: string) =>
  (await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: selfUser })).profile;

export async function updateMyProfile(userId: string, input: UpdateProfileInput) {
  if (input.username) {
    const taken = await prisma.profile.findFirst({
      where: { username: insensitive(input.username), userId: { not: userId } },
      select: { id: true },
    });
    if (taken) throw AppError.conflict("Username already taken", "USERNAME_TAKEN");
  }

  await prisma.profile.update({
    where: { userId },
    // An empty phone number clears the field.
    data: { ...input, phone: input.phone === "" ? null : input.phone },
  });
  return ownProfile(userId);
}

export async function updateProfileImage(userId: string, file: Express.Multer.File) {
  if (!isImage(file.buffer)) throw AppError.badRequest("Only JPG, PNG, and WEBP images are allowed");

  const previous = await prisma.profile.findUnique({
    where: { userId },
    select: { profileImagePublicId: true },
  });
  if (!previous) throw AppError.notFound("Profile not found");

  const { url, publicId } = await uploadBufferToCloudinary(file.buffer, "avatars");
  try {
    await prisma.profile.update({
      where: { userId },
      data: { profileImage: url, profileImagePublicId: publicId },
    });
  } catch (error) {
    await deleteFromCloudinary(publicId);
    throw error;
  }
  await deleteFromCloudinary(previous.profileImagePublicId);
  return ownProfile(userId);
}

export async function getListingsForUser(username: string, query: Record<string, unknown>) {
  const { userId } = await findPublicProfile(username);
  const { page, limit, skip } = getPaginationParams(query);
  const where = { ...searchable, ownerId: userId };

  const [listings, total] = await Promise.all([
    prisma.listing.findMany({ where, select: listingCard, skip, take: limit, orderBy: { createdAt: "desc" } }),
    prisma.listing.count({ where }),
  ]);

  return { listings, pagination: buildPaginationMeta(total, page, limit) };
}
