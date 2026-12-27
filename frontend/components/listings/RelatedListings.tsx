"use client";

import { useQuery } from "@tanstack/react-query";
import { getListings, type Listing } from "@/lib/api/listings";
import { ListingCard } from "./ListingCard";

/** Other published listings in the same city with the same sale/rent type. */
export function RelatedListings({ listing }: { listing: Listing }) {
  const { data } = useQuery({
    queryKey: ["listings", "related", listing.city, listing.listingType],
    queryFn: () => getListings({ city: listing.city, listingType: listing.listingType, limit: 4 }),
  });
  const related = data?.listings.filter((item) => item.id !== listing.id).slice(0, 3) ?? [];

  if (!related.length) return null;

  return (
    <section className="mt-16 border-t border-border pt-10">
      <h2 className="font-heading text-3xl font-semibold">More in {listing.city}</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((item) => <ListingCard key={item.id} listing={item} />)}
      </div>
    </section>
  );
}
