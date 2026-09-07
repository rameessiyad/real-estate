import { z } from "zod";

const propertyTypeEnum = z.enum([
  "HOUSE",
  "APARTMENT",
  "VILLA",
  "LAND",
  "COMMERCIAL",
  "OFFICE",
  "SHOP",
  "OTHER",
]);

const listingTypeEnum = z.enum(["SALE", "RENT"]);

export const createListingSchema = z.object({
  body: z.object({
    title: z.string().min(5).max(150),
    description: z.string().min(20),
    propertyType: propertyTypeEnum,
    listingType: listingTypeEnum,
    price: z.number().positive(),
    bedrooms: z.number().int().min(0).default(0),
    bathrooms: z.number().int().min(0).default(0),
    area: z.number().positive().optional(),
    address: z.string().optional(),
    city: z.string().min(1),
    state: z.string().optional(),
    country: z.string().optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    features: z.array(z.string()).optional(),
  }),
});

export const updateListingSchema = z.object({
  body: createListingSchema.shape.body.partial(),
});

export const listingQuerySchema = z.object({
  query: z.object({
    city: z.string().optional(),
    state: z.string().optional(),
    propertyType: propertyTypeEnum.optional(),
    listingType: listingTypeEnum.optional(),
    minPrice: z.string().optional(),
    maxPrice: z.string().optional(),
    bedrooms: z.string().optional(),
    bathrooms: z.string().optional(),
    sortBy: z.enum(["price", "createdAt", "area"]).optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
});

export type CreateListingInput = z.infer<typeof createListingSchema>["body"];
export type UpdateListingInput = z.infer<typeof updateListingSchema>["body"];
