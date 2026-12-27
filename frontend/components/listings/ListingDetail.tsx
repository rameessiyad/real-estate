"use client";

import Link from "next/link";
import { Bath, BedDouble, Building2, Check, ChevronLeft, MapPin, Ruler, Share2 } from "lucide-react";
import { useCurrentUser } from "@/hooks/useAuth";
import { ReportButton } from "./ReportButton";
import { useListing } from "@/hooks/useListings";
import type { ListingDetail as Listing } from "@/lib/api/listings";
import { formatArea, formatPrice, propertyTypeLabel } from "@/lib/utils/format";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/EmptyState";
import { Reveal } from "@/components/ui/Reveal";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { Gallery } from "./Gallery";
import { OwnerCard } from "./OwnerCard";
import { RelatedListings } from "./RelatedListings";
import { WishlistButton } from "./WishlistButton";

const STATUS_NOTE: Record<string, string> = {
  DRAFT: "Draft — not published yet",
  SOLD: "Sold",
  RENTED: "Rented",
  ARCHIVED: "Archived",
  SUSPENDED: "Suspended",
};

export function ListingDetail({ listingId, initialData }: { listingId: string; initialData?: Listing }) {
  const toast = useToast();
  const { data: user } = useCurrentUser();
  const { data: listing, isLoading, isError, refetch } = useListing(listingId, initialData);

  if (isLoading) {
    return (
      <div aria-busy="true" role="status" aria-label="Loading property">
        <Skeleton className="mb-4 h-10 w-full" />
        <Skeleton className="h-72 sm:h-[28rem]" />
        <Skeleton className="mt-8 h-4 w-20" />
        <Skeleton className="mt-3 h-10 w-2/3" />
        <Skeleton className="mt-3 h-4 w-1/2" />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-4" />
            <Skeleton className="h-4" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div className="card space-y-4 p-6">
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !listing) {
    return (
      <ErrorState
        title="Property unavailable"
        description="It may have been removed, or we couldn't reach the server."
        onRetry={() => refetch()}
      />
    );
  }

  const location = [listing.address, listing.city, listing.state, listing.country].filter(Boolean).join(", ");
  const showRooms = listing.propertyType !== "LAND";
  const specs = [
    { icon: Building2, label: "Type", value: propertyTypeLabel(listing.propertyType) },
    ...(showRooms && listing.bedrooms > 0 ? [{ icon: BedDouble, label: "Bedrooms", value: listing.bedrooms }] : []),
    ...(showRooms && listing.bathrooms > 0 ? [{ icon: Bath, label: "Bathrooms", value: listing.bathrooms }] : []),
    ...(listing.area ? [{ icon: Ruler, label: "Area", value: formatArea(listing.area) }] : []),
  ];

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: listing!.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast("Link copied");
      }
    } catch (error) {
      // Closing the share sheet is not an error.
      if ((error as Error).name !== "AbortError") toast("Couldn't share this link", "error");
    }
  }

  return (
    <article>
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link href="/listings" className="flex items-center gap-1 text-sm font-semibold text-text-muted hover:text-text">
          <ChevronLeft className="h-4 w-4" /> All properties
        </Link>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-10" onClick={share}>
            <Share2 className="h-4 w-4" /> Share
          </Button>
          <WishlistButton listingId={listing.id} title={listing.title} className="border border-border-strong" />
        </div>
      </div>

      <Gallery images={listing.images} title={listing.title} />

      <header className="mt-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
          <span className="text-accent">{listing.listingType === "RENT" ? "For rent" : "For sale"}</span>
          {STATUS_NOTE[listing.status] && (
            <span className="rounded bg-surface-muted px-2 py-1">{STATUS_NOTE[listing.status]}</span>
          )}
        </div>
        <h1 className="mt-2 break-words font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{listing.title}</h1>
        <p className="mt-3 flex items-start gap-2 text-text-muted">
          <MapPin aria-hidden className="mt-1 h-4 w-4 shrink-0" /> {location}
        </p>
        <p className="mt-4 font-heading text-3xl font-semibold text-primary lg:hidden">
          {formatPrice(listing.price)}
          {listing.listingType === "RENT" && <span className="font-sans text-sm text-text-muted"> /month</span>}
        </p>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-10">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border">
            {specs.map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-surface p-4 last:odd:col-span-2">
                <Icon aria-hidden className="h-5 w-5 text-accent" strokeWidth={1.5} />
                <dt className="mt-3 text-xs text-text-muted">{label}</dt>
                <dd className="font-bold">{value}</dd>
              </div>
            ))}
          </dl>

          <Reveal>
            <section>
              <h2 className="font-heading text-2xl font-semibold">About this property</h2>
              <p className="mt-4 whitespace-pre-line break-words leading-8 text-text-muted">{listing.description}</p>
            </section>
          </Reveal>

          {listing.features.length > 0 && (
            <Reveal>
              <section className="border-t border-border pt-8">
                <h2 className="font-heading text-2xl font-semibold">Features &amp; amenities</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {listing.features.map((feature) => (
                    <li key={feature.id} className="flex items-center gap-2.5">
                      <Check aria-hidden className="h-4 w-4 shrink-0 text-success" /> {feature.name}
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          )}

          <section className="border-t border-border pt-8">
            <h2 className="font-heading text-2xl font-semibold">Location</h2>
            <p className="mt-3 text-text-muted">{location}</p>
            <ButtonLink
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              className="mt-4"
            >
              <MapPin className="h-4 w-4" /> Open in Google Maps
            </ButtonLink>
          </section>
        </div>

        <aside>
          <div className="lg:sticky lg:top-20">
            <OwnerCard listing={listing} />
            {user?.id !== listing.ownerId && <ReportButton listingId={listing.id} />}
          </div>
        </aside>
      </div>

      <RelatedListings listing={listing} />
    </article>
  );
}
