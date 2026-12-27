import { z } from "zod";

const propertyType = z.enum(["HOUSE", "APARTMENT", "VILLA", "LAND", "COMMERCIAL", "OFFICE", "SHOP", "OTHER"]);
const listingType = z.enum(["SALE", "RENT"]);
const text = (max: number) => z.string().trim().max(max);
// Upper bounds match the database column precision.
const price = z.number().positive().max(999_999_999_999);
const rooms = z.number().int().min(0).max(100);
const area = z.number().positive().max(99_999_999);

const listingBody = z.object({
  title: z.string().trim().min(5).max(150),
  description: z.string().trim().min(20).max(5000),
  propertyType,
  listingType,
  price,
  bedrooms: rooms,
  bathrooms: rooms,
  area: area.optional(),
  address: text(200).optional(),
  city: text(80).min(1),
  state: text(80).optional(),
  country: text(80).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  features: z.array(text(60).min(1)).max(30).optional(),
});

export const createListingSchema = z.object({
  body: listingBody.extend({ bedrooms: rooms.default(0), bathrooms: rooms.default(0) }),
});

// No defaults here: a partial update must not reset untouched fields.
export const updateListingSchema = z.object({
  // null clears the area.
  body: listingBody.partial().extend({ area: area.nullable().optional() }),
});

const listingStatus = z.enum(["DRAFT", "PUBLISHED", "SOLD", "RENTED", "ARCHIVED", "SUSPENDED"]);

export const listingStatusSchema = z.object({
  body: z.object({ status: z.enum(["DRAFT", "PUBLISHED", "SOLD", "RENTED", "ARCHIVED"]) }),
});

const positive = z.coerce.number().positive().max(999_999_999_999);
export const pageQuery = {
  page: z.coerce.number().int().min(1).max(10_000).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
};

export const listingQuerySchema = z.object({
  query: z.object({
    q: text(100).optional(),
    city: text(80).optional(),
    state: text(80).optional(),
    propertyType: propertyType.optional(),
    listingType: listingType.optional(),
    minPrice: positive.optional(),
    maxPrice: positive.optional(),
    bedrooms: z.coerce.number().int().min(0).max(100).optional(),
    bathrooms: z.coerce.number().int().min(0).max(100).optional(),
    minArea: positive.optional(),
    maxArea: positive.optional(),
    sortBy: z.enum(["price", "createdAt", "area"]).optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
    ...pageQuery,
  }),
});

export const myListingsSchema = z.object({
  query: z.object({ q: text(100).optional(), status: listingStatus.optional(), ...pageQuery }),
});

export const reorderImagesSchema = z.object({
  body: z.object({
    order: z
      .array(z.object({ id: z.string().uuid(), order: z.number().int().min(0).max(1000) }))
      .min(1)
      .max(50),
  }),
});

export type CreateListingInput = z.infer<typeof createListingSchema>["body"];
export type UpdateListingInput = z.infer<typeof updateListingSchema>["body"];
export type ListingQuery = z.infer<typeof listingQuerySchema>["query"];
export type OwnerStatus = z.infer<typeof listingStatusSchema>["body"]["status"];
