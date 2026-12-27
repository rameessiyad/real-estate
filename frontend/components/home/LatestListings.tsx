"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Home } from "lucide-react";
import { getListings } from "@/lib/api/listings";
import { ListingCard, ListingCardSkeleton } from "@/components/listings/ListingCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Reveal } from "@/components/ui/Reveal";

export function LatestListings() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["listings", "latest"],
    queryFn: () => getListings({ sortBy: "createdAt", sortOrder: "desc", limit: 6 }),
  });
  const listings = data?.listings ?? [];

  return (
    <section className="border-y border-border bg-surface-muted/50 py-16 sm:py-20">
      <div className="container-page">
        <SectionHeading
          eyebrow="Just listed"
          title="Latest properties"
          action={
            <ButtonLink href="/listings" variant="outline">
              View all <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          }
        />
        <div className="mt-8">
          {isError ? (
            <ErrorState onRetry={() => refetch()} />
          ) : !isLoading && listings.length === 0 ? (
            <EmptyState
              icon={Home}
              title="No properties listed yet"
              description="Be the first to publish a property on Homely."
              action={<ButtonLink href="/listings/create">List a property</ButtonLink>}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {isLoading
                ? Array.from({ length: 3 }, (_, i) => <ListingCardSkeleton key={i} />)
                : listings.map((listing, i) => (
                    <Reveal key={listing.id} delay={(i % 3) * 0.06}>
                      <ListingCard listing={listing} />
                    </Reveal>
                  ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
