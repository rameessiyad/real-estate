import { api } from "./client";
import type { CreateListingValues } from "@/lib/validation/listing";

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Listing {
  id: string;
  title: string;
  status: "DRAFT" | "PUBLISHED" | "SOLD" | "RENTED" | "ARCHIVED" | "SUSPENDED";
}

export async function createListing(values: CreateListingValues) {
  const { data } = await api.post<ApiEnvelope<Listing>>("/listings", values);
  return data.data;
}
