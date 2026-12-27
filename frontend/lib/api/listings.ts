import { api } from "./client";
import type { CreateListingValues } from "@/lib/validation/listing";

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ListingImage {
  id: string;
  listingId: string;
  url: string;
  order: number;
}

export interface ListingFeature {
  id: string;
  name: string;
}

export interface ListingOwner {
  id: string;
  profile: {
    firstName: string;
    lastName: string;
    username: string;
    profileImage: string | null;
    phone: string | null;
  } | null;
}

export type ListingStatus = "DRAFT" | "PUBLISHED" | "SOLD" | "RENTED" | "ARCHIVED" | "SUSPENDED";

export interface Listing {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  propertyType: string;
  listingType: "SALE" | "RENT";
  price: string;
  bedrooms: number;
  bathrooms: number;
  area: string | null;
  address: string | null;
  city: string;
  state: string | null;
  country: string | null;
  status: ListingStatus;
  createdAt: string;
  updatedAt?: string;
  images?: ListingImage[];
  /** Search results carry only the cover image, with the total here. */
  _count?: { likes: number; wishlists?: number; images?: number };
}

export interface ListingDetail extends Listing {
  images: ListingImage[];
  features: ListingFeature[];
  owner: ListingOwner;
  _count: { likes: number; wishlists: number };
  likedByMe: boolean;
  wishlistedByMe: boolean;
}

interface ListingsApiResponse {
  success: boolean;
  message: string;
  data: Listing[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginatedListings {
  listings: Listing[];
  total: number;
  page: number;
  totalPages: number;
}

/** Mirrors the query parameters the backend accepts. */
export interface ListingsQuery {
  q?: string;
  city?: string;
  state?: string;
  propertyType?: string;
  listingType?: "SALE" | "RENT";
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  minArea?: number;
  maxArea?: number;
  sortBy?: "createdAt" | "price" | "area";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export async function createListing(values: CreateListingValues) {
  const { data } = await api.post<ApiEnvelope<Listing>>("/listings", values);
  return data.data;
}

export async function getListings(
  query: ListingsQuery = {},
): Promise<PaginatedListings> {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, String(value));
    }
  });

  const { data } = await api.get<ListingsApiResponse>(
    `/listings?${params.toString()}`,
  );

  return {
    listings: data.data,
    total: data.pagination.total,
    page: data.pagination.page,
    totalPages: data.pagination.totalPages,
  };
}

export async function getListing(id: string) {
  const { data } = await api.get<ApiEnvelope<ListingDetail>>(`/listings/${id}`);
  return data.data;
}

export async function updateListing(
  id: string,
  values: Omit<Partial<CreateListingValues>, "area"> & { area?: number | null },
) {
  await api.patch(`/listings/${id}`, values);
}

export async function uploadListingImages(id: string, files: File[]) {
  const formData = new FormData();
  files.forEach((file) => formData.append("images", file));

  const { data } = await api.post<ApiEnvelope<ListingImage[]>>(
    `/listings/${id}/images`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return data.data;
}

export async function deleteListingImage(id: string, imageId: string) {
  await api.delete(`/listings/${id}/images/${imageId}`);
}

export async function reorderListingImages(
  id: string,
  order: Array<{ id: string; order: number }>,
) {
  await api.patch(`/listings/${id}/images/reorder`, { order });
}

export async function publishListing(id: string) {
  const { data } = await api.post<ApiEnvelope<Listing>>(
    `/listings/${id}/publish`,
  );
  return data.data;
}
