import type { ListingsQuery } from "@/lib/api/listings";
import { PROPERTY_TYPE_OPTIONS } from "@/lib/constants/listings";

export const PAGE_SIZE = 9;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first", sortBy: "createdAt", sortOrder: "desc" },
  { value: "price_asc", label: "Price: low to high", sortBy: "price", sortOrder: "asc" },
  { value: "price_desc", label: "Price: high to low", sortBy: "price", sortOrder: "desc" },
  { value: "area_desc", label: "Area: largest first", sortBy: "area", sortOrder: "desc" },
] as const;

/** URL keys that count as filters (sort and page do not). */
export const FILTER_KEYS = ["type", "property", "city", "state", "min", "max", "beds", "baths"] as const;

/** The API matches city/state exactly, so tidy up all-lowercase input. */
export function normalisePlace(value: string) {
  const trimmed = value.trim().replace(/\s+/g, " ");
  return trimmed === trimmed.toLowerCase()
    ? trimmed.replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
    : trimmed;
}

const positive = (value: string | null) => {
  const num = Number(value);
  return value && Number.isFinite(num) && num > 0 ? num : undefined;
};

export function queryFromParams(params: URLSearchParams): ListingsQuery {
  const type = params.get("type");
  const property = params.get("property");
  const sort = SORT_OPTIONS.find((option) => option.value === params.get("sort")) ?? SORT_OPTIONS[0];

  return {
    listingType: type === "buy" ? "SALE" : type === "rent" ? "RENT" : undefined,
    propertyType: PROPERTY_TYPE_OPTIONS.some((o) => o.value === property) ? property! : undefined,
    city: params.get("city") || undefined,
    state: params.get("state") || undefined,
    minPrice: positive(params.get("min")),
    maxPrice: positive(params.get("max")),
    bedrooms: positive(params.get("beds")),
    bathrooms: positive(params.get("baths")),
    sortBy: sort.sortBy,
    sortOrder: sort.sortOrder,
    page: positive(params.get("page")) ?? 1,
    limit: PAGE_SIZE,
  };
}
