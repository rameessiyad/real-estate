"use client";

import { useEffect, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import { useQuery } from "@tanstack/react-query";

import { motion } from "framer-motion";

import {
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";

import { getListings, type ListingsQuery } from "@/lib/api/listings";

import { ListingCard } from "@/components/listings/ListingCard";

import { ListingFilters } from "@/components/listings/ListingFilters";

function useDebouncedValue<T>(value: T, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export default function ListingsPage() {
  const router = useRouter();

  const searchParams = useSearchParams();

  const initialType = searchParams.get("type");

  const [filters, setFilters] = useState<ListingsQuery>({
    listingType:
      initialType === "buy"
        ? "SALE"
        : initialType === "rent"
          ? "RENT"
          : undefined,

    page: 1,
    limit: 9,
    sort: "newest",
  });

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const debouncedSearch = useDebouncedValue(filters.search);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [
      "listings",
      {
        ...filters,
        search: debouncedSearch,
      },
    ],

    queryFn: () =>
      getListings({
        ...filters,
        search: debouncedSearch,
      }),
  });

  const listings = data?.listings ?? [];

  const totalPages = data?.totalPages ?? 1;

  function updateFilters(next: Partial<ListingsQuery>) {
    setFilters((prev) => ({
      ...prev,
      ...next,
      page: 1,
    }));
  }

  function goToPage(page: number) {
    setFilters((prev) => ({
      ...prev,
      page,
    }));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  useEffect(() => {
    const params = new URLSearchParams();

    if (filters.listingType === "SALE") {
      params.set("type", "buy");
    }

    if (filters.listingType === "RENT") {
      params.set("type", "rent");
    }

    router.replace(
      `/listings${params.toString() ? `?${params.toString()}` : ""}`,
      {
        scroll: false,
      },
    );

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.listingType]);

  return (
    <main className="min-h-screen overflow-hidden bg-bg">
      {/* ============================================================
          BACKGROUND
      ============================================================ */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />

        <div className="absolute -right-40 top-[500px] h-96 w-96 rounded-full bg-accent/5 blur-3xl" />
      </div>

      <section className="px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        <div className="mx-auto max-w-7xl">
          {/* ========================================================
              HEADER
          ========================================================= */}

          <motion.div
            initial={{
              opacity: 0,
              y: 25,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.55,
            }}
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                  <Sparkles className="h-3.5 w-3.5" />
                  Discover your next home
                </div>

                <h1 className="mt-4 font-heading text-4xl font-extrabold tracking-tight text-text sm:text-5xl">
                  Explore properties
                </h1>

                <p className="mt-3 max-w-2xl text-base leading-7 text-text-muted sm:text-lg">
                  Browse verified homes, apartments, villas and more across
                  India.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-2xl border border-border bg-surface px-4 py-3 shadow-sm">
                  <p className="text-xs text-text-muted">Properties</p>

                  <p className="mt-0.5 font-heading text-xl font-bold text-text">
                    {isLoading ? "—" : `${data?.total ?? 0}`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((value) => !value)}
                  className="flex h-[58px] items-center gap-2 rounded-2xl border border-border bg-surface px-4 text-sm font-semibold text-text shadow-sm lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                </button>
              </div>
            </div>

            {/* Search bar */}
            <div className="mt-8 flex flex-col gap-3 rounded-3xl border border-border bg-surface p-3 shadow-sm sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-text-muted" />

                <input
                  type="text"
                  placeholder="Search by property title or city..."
                  value={filters.search ?? ""}
                  onChange={(event) =>
                    updateFilters({
                      search: event.target.value || undefined,
                    })
                  }
                  className="h-12 w-full rounded-2xl bg-bg pl-12 pr-4 text-sm text-text outline-none transition-all placeholder:text-text-muted/70 focus:ring-2 focus:ring-primary/15"
                />
              </div>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="hidden h-12 items-center justify-center gap-2 rounded-2xl border border-border bg-bg px-5 text-sm font-semibold text-text transition-all hover:border-primary hover:text-primary lg:flex"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </button>
            </div>
          </motion.div>

          {/* ========================================================
              MAIN CONTENT
          ========================================================= */}

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[290px_minmax(0,1fr)]">
            {/* Desktop sidebar */}
            <aside className="hidden lg:block lg:sticky lg:top-24 lg:h-fit">
              <ListingFilters filters={filters} onChange={updateFilters} />
            </aside>

            {/* ======================================================
                MOBILE FILTERS
            ======================================================= */}

            {mobileFiltersOpen && (
              <div className="fixed inset-0 z-50 lg:hidden">
                <div
                  className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                  onClick={() => setMobileFiltersOpen(false)}
                />

                <motion.div
                  initial={{
                    opacity: 0,
                    x: "-100%",
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  transition={{
                    duration: 0.3,
                  }}
                  className="relative h-full w-[88%] max-w-sm overflow-y-auto bg-bg p-5 shadow-2xl"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                        Search
                      </p>

                      <h2 className="mt-1 font-heading text-xl font-bold text-text">
                        Filters
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(false)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-text-muted"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <ListingFilters filters={filters} onChange={updateFilters} />

                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="mt-4 h-12 w-full rounded-xl bg-primary text-sm font-semibold text-white"
                  >
                    Show results
                  </button>
                </motion.div>
              </div>
            )}

            {/* ======================================================
                RESULTS
            ======================================================= */}

            <div className="min-w-0">
              {/* Result header */}
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-text">
                    {isLoading
                      ? "Finding properties..."
                      : `${data?.total ?? 0} properties found`}
                  </p>

                  {!isLoading && filters.search && (
                    <p className="mt-1 text-xs text-text-muted">
                      Results for “{filters.search}”
                    </p>
                  )}
                </div>

                {isFetching && !isLoading && (
                  <div className="flex items-center gap-2 text-xs font-medium text-primary">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                    Updating results...
                  </div>
                )}
              </div>

              {/* ====================================================
                  LOADING
              ===================================================== */}

              {isLoading ? (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {Array.from({
                    length: 6,
                  }).map((_, index) => (
                    <ListingCardSkeleton key={index} />
                  ))}
                </div>
              ) : listings.length === 0 ? (
                /* ====================================================
                   EMPTY
                ===================================================== */

                <motion.div
                  initial={{
                    opacity: 0,
                    y: 20,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="rounded-3xl border border-dashed border-border bg-surface px-6 py-24 text-center"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                    <Search className="h-7 w-7 text-primary" />
                  </div>

                  <h2 className="mt-5 font-heading text-xl font-bold text-text">
                    No properties found
                  </h2>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-muted">
                    We couldn&apos;t find any properties matching your current
                    search and filters. Try adjusting your search criteria.
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      setFilters({
                        page: 1,
                        limit: 9,
                        sort: "newest",
                      })
                    }
                    className="mt-6 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/15 transition-transform hover:scale-[1.02]"
                  >
                    Clear all filters
                  </button>
                </motion.div>
              ) : (
                /* ====================================================
                   RESULTS GRID
                ===================================================== */

                <div
                  className={`grid gap-6 sm:grid-cols-2 xl:grid-cols-3 transition-opacity duration-300 ${
                    isFetching ? "opacity-60" : "opacity-100"
                  }`}
                >
                  {listings.map((listing, index) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      index={index % 6}
                    />
                  ))}
                </div>
              )}

              {/* ====================================================
                  PAGINATION
              ===================================================== */}

              {totalPages > 1 && (
                <motion.div
                  initial={{
                    opacity: 0,
                  }}
                  animate={{
                    opacity: 1,
                  }}
                  className="mt-10 flex items-center justify-center"
                >
                  <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface p-2 shadow-sm">
                    <button
                      type="button"
                      onClick={() =>
                        goToPage(Math.max(1, (filters.page ?? 1) - 1))
                      }
                      disabled={(filters.page ?? 1) <= 1}
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-text transition-colors hover:bg-bg disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <div className="min-w-[110px] text-center">
                      <p className="text-xs text-text-muted">Page</p>

                      <p className="text-sm font-bold text-text">
                        {filters.page}{" "}
                        <span className="font-normal text-text-muted">
                          / {totalPages}
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        goToPage(Math.min(totalPages, (filters.page ?? 1) + 1))
                      }
                      disabled={(filters.page ?? 1) >= totalPages}
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-text transition-colors hover:bg-bg disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

/* ================================================================
   LOADING SKELETON
================================================================ */

function ListingCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-surface">
      <div className="h-64 animate-pulse bg-surface-muted" />

      <div className="p-5">
        <div className="h-5 w-3/4 animate-pulse rounded-lg bg-surface-muted" />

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
