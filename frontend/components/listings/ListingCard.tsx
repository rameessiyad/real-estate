"use client";

import Image from "next/image";

import Link from "next/link";

import { useState } from "react";

import { motion } from "framer-motion";

import {
  Bed,
  Bath,
  Square,
  MapPin,
  ArrowUpRight,
  Heart,
  ImageIcon,
  Sparkles,
} from "lucide-react";

import type { Listing } from "@/lib/api/listings";

import { formatPrice } from "@/lib/utils/format";

interface ListingCardProps {
  listing: Listing & {
    images?: {
      url: string;
    }[];
  };

  index?: number;
}

export function ListingCard({ listing, index = 0 }: ListingCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);

  const image = listing.images?.[0]?.url ?? "/images/property-placeholder.jpg";

  const imageCount = listing.images?.length ?? 0;

  const isRent = listing.listingType === "RENT";

  return (
    <motion.article
      initial={{
        opacity: 0,
        y: 40,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        margin: "-80px",
      }}
      transition={{
        duration: 0.55,
        delay: index * 0.07,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{
        y: -8,
      }}
      className="group overflow-hidden rounded-3xl border border-border bg-surface shadow-sm transition-shadow duration-300 hover:shadow-2xl"
    >
      {/* =========================================================
          IMAGE
      ========================================================== */}

      <Link href={`/listings/${listing.id}`}>
        <div className="relative h-64 overflow-hidden bg-surface-muted">
          {/* Image */}
          <motion.div
            whileHover={{
              scale: 1.08,
            }}
            transition={{
              duration: 0.7,
              ease: "easeOut",
            }}
            className="absolute inset-0"
          >
            <Image
              src={image}
              alt={listing.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className="object-cover"
            />
          </motion.div>

          {/* Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />

          {/* Top row */}
          <div className="absolute left-4 right-4 top-4 flex items-start justify-between">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-text shadow-lg backdrop-blur-md">
                {isRent ? "For Rent" : "For Sale"}
              </span>

              {index === 0 && (
                <span className="flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-white shadow-lg">
                  <Sparkles className="h-3 w-3" />
                  Featured
                </span>
              )}
            </div>

            <button
              type="button"
              aria-label={`Save ${listing.title}`}
              onClick={(event) => {
                event.preventDefault();
                setIsFavorite((value) => !value);
              }}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-lg backdrop-blur-md transition-all hover:scale-110 ${
                isFavorite
                  ? "bg-danger text-white"
                  : "bg-white/90 text-text hover:text-danger"
              }`}
            >
              <Heart
                className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`}
              />
            </button>
          </div>

          {/* Bottom info */}
          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-white/80">
                <MapPin className="h-3.5 w-3.5 shrink-0" />

                <span className="truncate text-xs font-medium">
                  {listing.city}
                </span>
              </div>
            </div>

            {imageCount > 0 && (
              <div className="flex shrink-0 items-center gap-1 rounded-full bg-black/45 px-2.5 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
                <ImageIcon className="h-3 w-3" />
                {imageCount}
              </div>
            )}
          </div>
        </div>
      </Link>

      {/* =========================================================
          CONTENT
      ========================================================== */}

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/listings/${listing.id}`}>
              <h3 className="line-clamp-1 font-heading text-xl font-bold text-text transition-colors hover:text-primary">
                {listing.title}
              </h3>
            </Link>

            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-text-muted">
              <MapPin className="h-3.5 w-3.5 text-primary" />

              <span className="truncate">{listing.city}</span>
            </p>
          </div>
        </div>

        {/* Price */}
        <p className="mt-4 font-heading text-2xl font-extrabold text-primary">
          {formatPrice(listing.price)}
          {isRent && (
            <span className="ml-1 text-sm font-medium text-text-muted">
              /month
            </span>
          )}
        </p>

        {/* Stats */}
        {listing.propertyType !== "LAND" && (
          <div className="mt-5 flex items-center gap-3 border-t border-border pt-4 text-xs text-text-muted">
            <div className="flex items-center gap-1.5">
              <Bed className="h-4 w-4 text-text-muted" />

              <span>{listing.bedrooms ?? 0} Beds</span>
            </div>

            <span className="h-4 w-px bg-border" />

            <div className="flex items-center gap-1.5">
              <Bath className="h-4 w-4 text-text-muted" />

              <span>{listing.bathrooms ?? 0} Baths</span>
            </div>

            {listing.area && (
              <>
                <span className="h-4 w-px bg-border" />

                <div className="flex items-center gap-1.5">
                  <Square className="h-4 w-4 text-text-muted" />

                  <span>{listing.area} sqft</span>
                </div>
              </>
            )}
          </div>
        )}

        {/* Action */}
        <Link href={`/listings/${listing.id}`}>
          <button
            type="button"
            className="mt-5 flex h-11 w-full items-center justify-center rounded-xl border border-border bg-bg text-sm font-semibold text-text transition-all duration-300 hover:border-primary hover:bg-primary hover:text-white group-hover:shadow-md"
          >
            View property
            <ArrowUpRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </Link>
      </div>
    </motion.article>
  );
}
