"use client";

import { useState } from "react";

import Image from "next/image";

import { motion, AnimatePresence } from "framer-motion";

import {
  BedDouble,
  Bath,
  Ruler,
  MapPin,
  Phone,
  Loader2,
  ImageIcon,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  ShieldCheck,
  Home,
  CheckCircle2,
  Sparkles,
  UserRound,
  ArrowUpRight,
} from "lucide-react";

import { useListing } from "@/hooks/useListings";

import { PROPERTY_TYPE_OPTIONS } from "@/lib/constants/listings";

import { Button } from "@/components/ui/Button";

function formatPrice(price: string, listingType: "SALE" | "RENT") {
  const value = Number(price);

  const formatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

  return listingType === "RENT" ? `${formatted}/mo` : formatted;
}

export function ListingDetail({ listingId }: { listingId: string }) {
  const { data: listing, isLoading, isError } = useListing(listingId);

  const [activeImage, setActiveImage] = useState(0);

  const [isFavorite, setIsFavorite] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>

          <p className="text-sm text-text-muted">Loading property...</p>
        </div>
      </div>
    );
  }

  if (isError || !listing) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="max-w-md rounded-3xl border border-border bg-surface p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10">
            <Home className="h-6 w-6 text-danger" />
          </div>

          <h1 className="mt-5 font-heading text-xl font-bold text-text">
            Listing not found
          </h1>

          <p className="mt-2 text-sm leading-6 text-text-muted">
            This property may have been removed or is no longer available.
          </p>
        </div>
      </div>
    );
  }

  const propertyMeta = PROPERTY_TYPE_OPTIONS.find(
    (p) => p.value === listing.propertyType,
  );

  const images = listing.images;

  const owner = listing.owner;

  const ownerName = owner.profile
    ? `${owner.profile.firstName ?? ""} ${owner.profile.lastName ?? ""}`.trim()
    : owner.email;

  const locationParts = [
    listing.address,
    listing.city,
    listing.state,
    listing.country,
  ].filter(Boolean);

  const nextImage = () => {
    if (!images.length) return;

    setActiveImage((current) =>
      current === images.length - 1 ? 0 : current + 1,
    );
  };

  const previousImage = () => {
    if (!images.length) return;

    setActiveImage((current) =>
      current === 0 ? images.length - 1 : current - 1,
    );
  };

  return (
    <div className="relative">
      {/* ============================================================
          BACKGROUND
      ============================================================ */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-40 top-40 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />

        <div className="absolute -right-40 top-[500px] h-96 w-96 rounded-full bg-accent/5 blur-3xl" />
      </div>

      {/* ============================================================
          TOP META
      ============================================================ */}

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
              <Sparkles className="h-3 w-3" />

              {propertyMeta?.label}
            </span>

            <span className="rounded-full bg-surface-muted px-3 py-1.5 text-xs font-semibold text-text-muted">
              {listing.listingType === "RENT" ? "For Rent" : "For Sale"}
            </span>

            {listing.listingType === "SALE" && (
              <span className="rounded-full bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">
                Available
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Share listing"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-text-muted transition-all hover:border-primary hover:text-primary"
          >
            <Share2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label="Save listing"
            onClick={() => setIsFavorite((value) => !value)}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all ${
              isFavorite
                ? "border-danger/20 bg-danger/10 text-danger"
                : "border-border bg-surface text-text-muted hover:border-danger/20 hover:text-danger"
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`} />
          </button>
        </div>
      </motion.div>

      {/* ============================================================
          GALLERY
      ============================================================ */}

      <motion.section
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: 0.6,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative overflow-hidden rounded-[32px] border border-border bg-surface shadow-xl"
      >
        {images.length > 0 ? (
          <div className="relative">
            {/* Main image */}
            <div className="relative aspect-[16/8.5] min-h-[300px] overflow-hidden sm:min-h-[420px] lg:min-h-[580px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={images[activeImage].id}
                  initial={{
                    opacity: 0,
                    scale: 1.05,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.98,
                  }}
                  transition={{
                    duration: 0.45,
                  }}
                  className="absolute inset-0"
                >
                  <Image
                    src={images[activeImage].url}
                    alt={listing.title}
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover"
                  />

                  {/* Image gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
                </motion.div>
              </AnimatePresence>

              {/* Top badges */}
              <div className="absolute left-5 top-5 flex flex-wrap gap-2 sm:left-7 sm:top-7">
                <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-text shadow-lg backdrop-blur-md">
                  {images.length} {images.length === 1 ? "Photo" : "Photos"}
                </span>

                {activeImage === 0 && (
                  <span className="rounded-full bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                    Cover photo
                  </span>
                )}
              </div>

              {/* Arrows */}
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={previousImage}
                    aria-label="Previous image"
                    className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-black/60 sm:left-6"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={nextImage}
                    aria-label="Next image"
                    className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-black/60 sm:right-6"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              {/* Bottom title */}
              <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7">
                <div className="max-w-3xl">
                  <motion.h1
                    initial={{
                      opacity: 0,
                      y: 10,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      delay: 0.15,
                    }}
                    className="font-heading text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl"
                  >
                    {listing.title}
                  </motion.h1>

                  <p className="mt-2 flex items-center gap-1.5 text-sm text-white/75">
                    <MapPin className="h-4 w-4 shrink-0" />

                    {locationParts.join(", ")}
                  </p>
                </div>
              </div>
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="border-t border-border bg-surface p-3 sm:p-4">
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {images.map((image, index) => (
                    <button
                      key={image.id}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all sm:h-20 sm:w-28 ${
                        index === activeImage
                          ? "border-primary shadow-md"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={image.url}
                        alt=""
                        fill
                        sizes="112px"
                        className="object-cover"
                      />

                      {index === activeImage && (
                        <div className="absolute inset-0 bg-primary/10" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex min-h-[400px] flex-col items-center justify-center bg-surface-muted text-text-muted">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface">
              <ImageIcon className="h-7 w-7" />
            </div>

            <p className="mt-4 text-sm font-medium">
              No property photos available
            </p>
          </div>
        )}
      </motion.section>

      {/* ============================================================
          CONTENT GRID
      ============================================================ */}

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* ==========================================================
            LEFT CONTENT
        =========================================================== */}

        <div className="min-w-0">
          {/* Header */}
          <motion.section
            initial={{
              opacity: 0,
              y: 20,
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
              duration: 0.5,
            }}
            className="rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8"
          >
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-text-muted">
                    {propertyMeta?.label}
                    {" · "}
                    {listing.listingType === "RENT" ? "For Rent" : "For Sale"}
                  </p>

                  <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
                    {formatPrice(listing.price, listing.listingType)}
                  </h2>

                  <p className="mt-2 flex items-start gap-2 text-sm text-text-muted">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />

                    <span>{locationParts.join(", ")}</span>
                  </p>
                </div>

                <div className="rounded-2xl bg-primary/5 px-4 py-3 sm:text-right">
                  <p className="text-xs font-medium text-text-muted">
                    Property ID
                  </p>

                  <p className="mt-1 max-w-[160px] truncate text-sm font-semibold text-text">
                    {listing.id}
                  </p>
                </div>
              </div>

              {/* Quick stats */}
              {listing.propertyType !== "LAND" && (
                <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border sm:grid-cols-3">
                  <Stat
                    icon={<BedDouble className="h-5 w-5" />}
                    value={String(listing.bedrooms ?? 0)}
                    label="Bedrooms"
                  />

                  <Stat
                    icon={<Bath className="h-5 w-5" />}
                    value={String(listing.bathrooms ?? 0)}
                    label="Bathrooms"
                  />

                  {listing.area && (
                    <Stat
                      icon={<Ruler className="h-5 w-5" />}
                      value={`${listing.area}`}
                      label="Sq. ft."
                    />
                  )}
                </div>
              )}
            </div>
          </motion.section>

          {/* Description */}
          <motion.section
            initial={{
              opacity: 0,
              y: 20,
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
              duration: 0.5,
              delay: 0.05,
            }}
            className="mt-6 rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8"
          >
            <SectionTitle icon={<FileTextIcon />} title="About this property" />

            <p className="mt-6 whitespace-pre-line text-[15px] leading-7 text-text-muted">
              {listing.description}
            </p>
          </motion.section>

          {/* Features */}
          {listing.features.length > 0 && (
            <motion.section
              initial={{
                opacity: 0,
                y: 20,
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
                duration: 0.5,
                delay: 0.1,
              }}
              className="mt-6 rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8"
            >
              <SectionTitle
                icon={<Sparkles className="h-5 w-5" />}
                title="Features & amenities"
              />

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {listing.features.map((feature) => (
                  <motion.div
                    key={feature.id}
                    whileHover={{
                      x: 3,
                    }}
                    className="flex items-center gap-3 rounded-xl border border-border bg-bg px-4 py-3"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-success/10">
                      <CheckCircle2 className="h-4 w-4 text-success" />
                    </div>

                    <span className="text-sm font-medium text-text">
                      {feature.name}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}

          {/* Location */}
          <motion.section
            initial={{
              opacity: 0,
              y: 20,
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
              duration: 0.5,
              delay: 0.15,
            }}
            className="mt-6 rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8"
          >
            <SectionTitle
              icon={<MapPin className="h-5 w-5" />}
              title="Location"
            />

            <div className="mt-6 overflow-hidden rounded-2xl border border-border">
              <div className="flex min-h-[170px] items-center justify-center bg-[linear-gradient(135deg,var(--color-primary-light),var(--color-surface-muted))]">
                <div className="text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
                    <MapPin className="h-6 w-6 text-primary" />
                  </div>

                  <p className="mt-3 text-sm font-semibold text-text">
                    {listing.city}, {listing.state}
                  </p>

                  <p className="mt-1 text-xs text-text-muted">
                    {locationParts.join(", ")}
                  </p>
                </div>
              </div>
            </div>
          </motion.section>
        </div>

        {/* ==========================================================
            RIGHT SIDEBAR
        =========================================================== */}

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <motion.div
            initial={{
              opacity: 0,
              x: 20,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            transition={{
              duration: 0.6,
            }}
            className="overflow-hidden rounded-3xl border border-border bg-surface shadow-xl"
          >
            {/* Price */}
            <div className="bg-[linear-gradient(135deg,var(--color-primary),var(--color-accent))] p-6 text-white">
              <p className="text-sm text-white/75">
                {listing.listingType === "RENT"
                  ? "Monthly rent"
                  : "Listed price"}
              </p>

              <p className="mt-1 font-heading text-3xl font-extrabold">
                {formatPrice(listing.price, listing.listingType)}
              </p>

              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-white/80">
                <ShieldCheck className="h-4 w-4" />
                Verified property listing
              </div>
            </div>

            {/* Owner */}
            <div className="p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                Listed by
              </p>

              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-primary/10 text-sm font-bold text-primary">
                  {owner.profile?.profileImage ? (
                    <Image
                      src={owner.profile.profileImage}
                      alt={ownerName}
                      width={48}
                      height={48}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    ownerName.charAt(0).toUpperCase()
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate font-heading text-base font-bold text-text">
                    {ownerName}
                  </p>

                  <p className="mt-1 flex items-center gap-1 text-xs text-success">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified owner
                  </p>
                </div>
              </div>

              {/* Contact */}
              <Button
                type="button"
                variant="gradient"
                fullWidth
                className="mt-6 h-12"
              >
                <Phone className="mr-2 h-4 w-4" />
                Contact owner
              </Button>

              <Button
                type="button"
                variant="outline"
                fullWidth
                className="mt-3 h-12"
              >
                <UserRound className="mr-2 h-4 w-4" />
                View profile
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Button>

              {/* Safety */}
              <div className="mt-5 rounded-2xl bg-bg p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />

                  <div>
                    <p className="text-xs font-semibold text-text">Stay safe</p>

                    <p className="mt-1 text-[11px] leading-5 text-text-muted">
                      Never send money before viewing the property and verifying
                      the owner.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </aside>
      </div>
    </div>
  );
}

/* ================================================================
   SECTION TITLE
================================================================ */

function SectionTitle({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
        {icon}
      </div>

      <h2 className="font-heading text-xl font-bold text-text">{title}</h2>
    </div>
  );
}

/* ================================================================
   STAT
================================================================ */

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-border p-4 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        {icon}
      </div>

      <div>
        <p className="font-heading text-lg font-bold text-text">{value}</p>

        <p className="text-xs text-text-muted">{label}</p>
      </div>
    </div>
  );
}

/* ================================================================
   SMALL FILE ICON
================================================================ */

function FileTextIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-5 w-5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
      />

      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14 2v6h6M8 13h8M8 17h6"
      />
    </svg>
  );
}
