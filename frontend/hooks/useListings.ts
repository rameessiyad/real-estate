import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as listingsApi from "@/lib/api/listings";
import type { CreateListingValues } from "@/lib/validation/listing";

export function useCreateListing() {
  return useMutation({
    mutationFn: (values: CreateListingValues) =>
      listingsApi.createListing(values),
  });
}

export function useListing(id: string) {
  return useQuery({
    queryKey: ["listings", id],
    queryFn: () => listingsApi.getListing(id),
    enabled: !!id,
  });
}

export function useUploadListingImages(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (files: File[]) => listingsApi.uploadListingImages(id, files),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listings", id] });
    },
  });
}

export function useDeleteListingImage(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (imageId: string) =>
      listingsApi.deleteListingImage(id, imageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listings", id] });
    },
  });
}

export function usePublishListing(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => listingsApi.publishListing(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}
