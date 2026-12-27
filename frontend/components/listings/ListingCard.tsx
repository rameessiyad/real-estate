"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Bath, BedDouble, Camera, ImageIcon, MapPin, Ruler } from "lucide-react";
import type { Listing } from "@/lib/api/listings";
import { formatArea, formatPrice, propertyTypeLabel } from "@/lib/utils/format";
import { Skeleton } from "@/components/ui/Skeleton";
import { WishlistButton } from "./WishlistButton";

export function ListingCard({ listing }: { listing: Listing }) {
  const [broken, setBroken] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const cover = broken ? undefined : listing.images?.[0]?.url;
  const photos = listing._count?.images ?? listing.images?.length ?? 0;
  const isRent = listing.listingType === "RENT";
  const showRooms = listing.propertyType !== "LAND";

  return (
    <article className="card group relative flex h-full flex-col overflow-hidden transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
        {cover ? (
          <Image
            src={cover}
            alt={listing.title}
            fill
            onError={() => setBroken(true)}
            onLoad={() => setLoaded(true)}
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className={`object-cover transition-[opacity,transform] duration-500 group-hover:scale-[1.04] ${loaded ? "opacity-100" : "opacity-0"}`}
          />
        ) : (
          <span className="flex h-full flex-col items-center justify-center gap-2 text-xs text-text-muted">
            <ImageIcon className="h-7 w-7" strokeWidth={1.5} />
            {broken ? "Photo unavailable" : "No photos yet"}
          </span>
        )}
        <span className="absolute left-3 top-3 rounded bg-white px-2.5 py-1 text-xs font-bold text-ink">
          {listing.status === "SOLD"
            ? "Sold"
            : listing.status === "RENTED"
              ? "Rented"
              : isRent
                ? "For rent"
                : "For sale"}
        </span>
        {photos > 1 && (
          <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded bg-black/70 px-2 py-1 text-xs font-medium text-white">
            <Camera aria-hidden className="h-3.5 w-3.5" /> {photos}
          </span>
        )}
      </div>

      <WishlistButton listingId={listing.id} title={listing.title} className="absolute right-3 top-3 z-10" />

      <div className="flex flex-1 flex-col p-5">
        <p className="font-heading text-2xl font-semibold text-text">
          {formatPrice(listing.price)}
          {isRent && <span className="font-sans text-sm font-medium text-text-muted"> /month</span>}
        </p>
        <h3 className="mt-1.5 line-clamp-1 font-semibold text-text">
          {/* Stretched link: the whole card is clickable. */}
          <Link href={`/listings/${listing.id}`} className="after:absolute after:inset-0 group-hover:text-primary">
            {listing.title}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-text-muted">
          <MapPin aria-hidden className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{[listing.city, listing.state].filter(Boolean).join(", ")}</span>
        </p>

        <ul className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-sm text-text-muted">
          <li className="font-semibold text-accent">{propertyTypeLabel(listing.propertyType)}</li>
          {showRooms && listing.bedrooms > 0 && (
            <li className="flex items-center gap-1.5">
              <BedDouble aria-hidden className="h-4 w-4" /> {listing.bedrooms} bed
            </li>
          )}
          {showRooms && listing.bathrooms > 0 && (
            <li className="flex items-center gap-1.5">
              <Bath aria-hidden className="h-4 w-4" /> {listing.bathrooms} bath
            </li>
          )}
          {listing.area && (
            <li className="flex items-center gap-1.5">
              <Ruler aria-hidden className="h-4 w-4" /> {formatArea(listing.area)}
            </li>
          )}
        </ul>
      </div>
    </article>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <Skeleton className="aspect-[4/3] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-7 w-1/2" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-4 w-full" />
      </div>
    </div>
  );
}
