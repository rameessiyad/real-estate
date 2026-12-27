import { z } from "zod";

export const createListingSchema = z.object({
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(150, "Title is too long"),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters")
    .max(5000, "Description is too long"),
  propertyType: z.enum([
    "HOUSE",
    "APARTMENT",
    "VILLA",
    "LAND",
    "COMMERCIAL",
    "OFFICE",
    "SHOP",
    "OTHER",
  ]),
  listingType: z.enum(["SALE", "RENT"]),
  price: z.coerce
    .number({ error: "Enter a valid price" })
    .positive("Price must be greater than 0"),
  bedrooms: z.coerce.number().int().min(0).default(0),
  bathrooms: z.coerce.number().int().min(0).default(0),
  area: z
    .union([
      z.coerce.number().positive("Area must be greater than 0"),
      z.literal(""),
    ])
    .optional()
    .transform((val) => (val === "" ? undefined : val)),
  address: z.string().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().optional(),
  country: z.string().optional(),
  features: z.array(z.string().min(1)).default([]),
});

// Two shapes: what the FORM produces (pre-coercion — price/area can be strings from inputs)
// vs what the API receives (post-coercion — numbers). useForm must use the input shape.
export type CreateListingFormInput = z.input<typeof createListingSchema>;
export type CreateListingValues = z.output<typeof createListingSchema>;
