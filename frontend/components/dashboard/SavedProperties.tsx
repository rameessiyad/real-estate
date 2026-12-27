"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { getSavedListings } from "@/lib/api/dashboard";
import { useCurrentUser } from "@/hooks/useAuth";
import { useListParams } from "@/hooks/useListParams";
import { ButtonLink } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { QueryList } from "@/components/ui/QueryList";
import { ListingCard, ListingCardSkeleton } from "@/components/listings/ListingCard";
import { PageTitle } from "./DashboardShell";

const grid = "grid gap-5 sm:grid-cols-2 xl:grid-cols-3";

export function SavedProperties() {
  const { data: user } = useCurrentUser();
  const params = useListParams();
  const query = useQuery({
    queryKey: ["wishlist", user?.id, "page", params.page],
    queryFn: () => getSavedListings(params.page),
    placeholderData: keepPreviousData,
    enabled: !!user,
  });

  return (
    <>
      <PageTitle title="Saved properties" description="Tap the heart to remove one." />
      <QueryList
        query={{ ...query, data: query.data?.items }}
        skeleton={
          <div className={grid}>
            {Array.from({ length: 3 }, (_, i) => <ListingCardSkeleton key={i} />)}
          </div>
        }
        empty={{
          icon: Heart,
          title: "Nothing saved yet",
          description: "Save properties you like and compare them here.",
          action: <ButtonLink href="/listings">Browse properties</ButtonLink>,
        }}
      >
        {(items) => (
          <div className={grid}>
            {items.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
          </div>
        )}
      </QueryList>
      <Pagination page={params.page} totalPages={query.data?.totalPages ?? 1} onChange={params.setPage} />
    </>
  );
}
