// Every user-related response is built from these explicit selects, so that
// passwordHash, googleId, emails etc. can never leak through an `include`.
import { Prisma } from "../types/prisma";

const profileFields = {
  firstName: true,
  lastName: true,
  username: true,
  profileImage: true,
} satisfies Prisma.ProfileSelect;

/** Safe to show to anyone. */
export const publicUser = {
  id: true,
  profile: { select: profileFields },
} satisfies Prisma.UserSelect;

/** A listing's owner on its detail page (the phone number is shown there). */
export const listingOwner = {
  id: true,
  profile: { select: { ...profileFields, phone: true } },
} satisfies Prisma.UserSelect;

/** The signed-in user's own account. */
export const selfUser = {
  id: true,
  email: true,
  role: true,
  provider: true,
  createdAt: true,
  profile: { select: { ...profileFields, phone: true, bio: true, location: true } },
} satisfies Prisma.UserSelect;

/** Public listing columns (internal moderation fields are left out). */
export const listingFields = {
  id: true,
  ownerId: true,
  title: true,
  description: true,
  propertyType: true,
  listingType: true,
  price: true,
  bedrooms: true,
  bathrooms: true,
  area: true,
  address: true,
  city: true,
  state: true,
  country: true,
  latitude: true,
  longitude: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ListingSelect;

export const imageFields = {
  id: true,
  listingId: true,
  url: true,
  order: true,
} satisfies Prisma.ListingImageSelect;

export const listingCard = {
  ...listingFields,
  images: { select: imageFields, orderBy: { order: "asc" } },
} satisfies Prisma.ListingSelect;
