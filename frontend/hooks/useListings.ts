import { useMutation } from "@tanstack/react-query";
import * as listingsApi from "@/lib/api/listings";
import type { CreateListingValues } from "@/lib/validation/listing";

export function useCreateListing() {
  return useMutation({
    mutationFn: (values: CreateListingValues) =>
      listingsApi.createListing(values),
  });
}
