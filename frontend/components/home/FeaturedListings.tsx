"use client";

import Link from "next/link";

import { motion } from "framer-motion";

import { useQuery } from "@tanstack/react-query";

import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/Button";

import { ListingCard } from "@/components/listings/ListingCard";

import { getListings } from "@/lib/api/listings";

export function FeaturedListings() {
  const { data, isLoading } = useQuery({
    queryKey: ["listings", "featured"],
    queryFn: () =>
      getListings({
        sort: "newest",
        limit: 6,
      }),
  });

  const listings = data?.listings ?? [];

  return (
    <section className="relative overflow-hidden bg-bg px-6 py-24 lg:px-12 lg:py-32">
      {/* ============================================================
          BACKGROUND DECORATION
      ============================================================ */}

      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />

      <div className="pointer-events-none absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-accent/5 blur-3xl" />

      <motion.div
        animate={{
          x: [0, 40, 0],
          y: [0, -20, 0],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute right-[20%] top-24 h-32 w-32 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl">
        {/* ============================================================
            SECTION HEADER
        ============================================================ */}

        <motion.div
          initial={{
            opacity: 0,
            y: 30,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
            margin: "-100px",
          }}
          transition={{
            duration: 0.7,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-2xl">
            {/* Badge */}
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.9,
              }}
              whileInView={{
                opacity: 1,
                scale: 1,
              }}
              viewport={{
                once: true,
              }}
              transition={{
                duration: 0.5,
              }}
              className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-primary"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Featured properties
            </motion.div>

            {/* Heading */}
            <h2 className="mt-5 font-heading text-4xl font-extrabold tracking-tight text-text sm:text-5xl">
              Homes worth
              <span className="block bg-[linear-gradient(90deg,var(--color-primary),var(--color-accent))] bg-clip-text text-transparent">
                taking a closer look at.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-base leading-7 text-text-muted sm:text-lg">
              Explore some of the newest properties added to Homely. Find a
              place that feels right, then connect directly with the owner.
            </p>

            {/* Accent line */}
            <div className="mt-6 flex items-center gap-3">
              <div className="h-1 w-16 rounded-full bg-primary" />

              <div className="h-1 w-8 rounded-full bg-accent" />

              <div className="h-1 w-2 rounded-full bg-text-muted/30" />
            </div>
          </div>

          {/* Desktop CTA */}
          <Link href="/listings" className="hidden sm:block">
            <Button variant="outline" className="h-12 rounded-xl px-5">
              View all listings
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </motion.div>

        {/* Mobile CTA */}
        <motion.div
          initial={{
            opacity: 0,
          }}
          whileInView={{
            opacity: 1,
          }}
          viewport={{
            once: true,
          }}
          className="mt-6 sm:hidden"
        >
          <Link href="/listings">
            <Button variant="outline" fullWidth className="h-12 rounded-xl">
              View all listings
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </motion.div>

        {/* ============================================================
            LISTINGS GRID
        ============================================================ */}

        <div className="mt-12">
          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <FeaturedListingSkeleton key={index} />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <motion.div
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="rounded-3xl border border-dashed border-border bg-surface px-6 py-20 text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>

              <h3 className="mt-5 font-heading text-xl font-bold text-text">
                New homes are coming
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-muted">
                No listings have been published yet. Check back soon to discover
                the newest properties on Homely.
              </p>

              <Link href="/listings">
                <Button variant="outline" className="mt-6">
                  Browse listings
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {listings.map((listing, index) => (
                <motion.div
                  key={listing.id}
                  initial={{
                    opacity: 0,
                    y: 45,
                  }}
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  viewport={{
                    once: true,
                    margin: "-100px",
                  }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.09,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <ListingCard listing={listing} index={0} />
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* ============================================================
            BOTTOM CTA
        ============================================================ */}

        {!isLoading && listings.length > 0 && (
          <motion.div
            initial={{
              opacity: 0,
              y: 25,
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
              duration: 0.6,
            }}
            className="mt-16"
          >
            <div className="relative overflow-hidden rounded-3xl border border-border bg-surface px-6 py-8 shadow-sm sm:px-8 sm:py-10">
              {/* CTA glow */}
              <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />

              <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />

                    <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                      Keep exploring
                    </span>
                  </div>

                  <h3 className="mt-2 font-heading text-2xl font-bold text-text sm:text-3xl">
                    Your next home could be one click away.
                  </h3>

                  <p className="mt-2 max-w-xl text-sm leading-6 text-text-muted">
                    Explore every available property and find something that
                    fits your lifestyle and budget.
                  </p>
                </div>

                <Link href="/listings">
                  <Button
                    variant="gradient"
                    className="h-12 shrink-0 px-6 shadow-lg shadow-primary/15"
                  >
                    Explore more listings
                    <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

/* ================================================================
   LOADING SKELETON
================================================================ */

function FeaturedListingSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
      {/* Image */}
      <div className="h-64 animate-pulse bg-surface-muted" />

      {/* Content */}
      <div className="p-5">
        <div className="h-5 w-3/4 animate-pulse rounded-lg bg-surface-muted" />

        <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-surface-muted" />

        <div className="mt-4 h-7 w-1/2 animate-pulse rounded-lg bg-surface-muted" />

        <div className="mt-5 h-px bg-border" />

        <div className="mt-5 flex gap-3">
          <div className="h-4 w-16 animate-pulse rounded bg-surface-muted" />

          <div className="h-4 w-16 animate-pulse rounded bg-surface-muted" />

          <div className="h-4 w-20 animate-pulse rounded bg-surface-muted" />
        </div>

        <div className="mt-6 h-11 animate-pulse rounded-xl bg-surface-muted" />
      </div>
    </div>
  );
}
