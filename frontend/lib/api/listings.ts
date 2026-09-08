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
  email: string;
  profile: {
    firstName: string;
    lastName: string;
    username: string;
    profileImage: string | null;
    phone: string | null;
  } | null;
}

export interface Listing {
  id: string;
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
  status: "DRAFT" | "PUBLISHED" | "SOLD" | "RENTED" | "ARCHIVED" | "SUSPENDED";
  createdAt: string;
}

export interface ListingDetail extends Listing {
  images: ListingImage[];
  features: ListingFeature[];
  owner: ListingOwner;
  _count: { likes: number; wishlists: number };
  likedByMe: boolean;
  wishlistedByMe: boolean;
}

export async function createListing(values: CreateListingValues) {
  const { data } = await api.post<ApiEnvelope<Listing>>("/listings", values);
  return data.data;
}

export async function getListing(id: string) {
  const { data } = await api.get<ApiEnvelope<ListingDetail>>(`/listings/${id}`);
  return data.data;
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
