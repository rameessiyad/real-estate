"use client";

import { useListing } from "@/hooks/useListings";
import { useCurrentUser } from "@/hooks/useAuth";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { CreateListingForm } from "./CreateListingForm";

export function EditListing({ id }: { id: string }) {
  const { data: user } = useCurrentUser();
  // Fetched fresh so a stale cache can't overwrite newer values.
  const { data: listing, isError, isFetchedAfterMount, refetch } = useListing(id);

  if (isError) return <ErrorState title="Property unavailable" onRetry={() => refetch()} />;
  if (!listing || !isFetchedAfterMount) return <Skeleton className="h-[36rem]" />;
  if (listing.ownerId !== user?.id) {
    return <ErrorState title="Not your listing" description="Only the owner can edit this property." />;
  }
  return (
    <div className="max-w-3xl">
      <CreateListingForm listing={listing} listingType={listing.listingType} propertyType={listing.propertyType} />
    </div>
  );
}
