"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, SearchX, SlidersHorizontal, X } from "lucide-react";
import { getListings } from "@/lib/api/listings";
import { FILTER_KEYS, SORT_OPTIONS, queryFromParams } from "@/lib/listing-search";
import { formatPrice, propertyTypeLabel } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { FadeIn } from "@/components/ui/FadeIn";
import { Spinner } from "@/components/ui/Spinner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Select } from "@/components/ui/Select";
import { ListingCard, ListingCardSkeleton } from "./ListingCard";
import { ListingFilters, type FilterUpdates } from "./ListingFilters";

function chipLabel(key: string, value: string) {
  switch (key) {
    case "type": return value === "rent" ? "For rent" : "For sale";
    case "q": return `“${value}”`;
    case "property": return propertyTypeLabel(value);
    case "min": return `From ${formatPrice(value)}`;
    case "max": return `Up to ${formatPrice(value)}`;
    case "minArea": return `From ${value} sq ft`;
    case "maxArea": return `Up to ${value} sq ft`;
    case "beds": return `${value}+ beds`;
    case "baths": return `${value}+ baths`;
    default: return value;
  }
}

export function ListingsExplorer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // The URL is the single source of truth for filters, sort and page.
  const query = queryFromParams(new URLSearchParams(searchParams.toString()));
  const page = query.page ?? 1;

  const { data, isLoading, isFetching, isError, isPlaceholderData, refetch } = useQuery({
    queryKey: ["listings", "search", query],
    queryFn: () => getListings(query),
    placeholderData: keepPreviousData,
  });

  const listings = data?.listings ?? [];
  const totalPages = data?.totalPages ?? 1;
  const active = FILTER_KEYS.flatMap((key) => {
    const value = searchParams.get(key);
    return value ? [{ key, value }] : [];
  });

  function update(updates: FilterUpdates) {
    const params = new URLSearchParams(searchParams.toString());
    if (!("page" in updates)) params.delete("page");
    for (const [key, value] of Object.entries(updates)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const search = params.toString();
    router.push(search ? `/listings?${search}` : "/listings", { scroll: false });
  }

  function goToPage(next: number) {
    update({ page: next > 1 ? String(next) : undefined });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const clearAll = () => update(Object.fromEntries(FILTER_KEYS.map((key) => [key, undefined])));

  const heading =
    query.listingType === "RENT" ? "Properties for rent"
    : query.listingType === "SALE" ? "Properties for sale"
    : "All properties";

  // Remounting resets the typed (not yet applied) values when the URL changes.
  const filters = (
    <ListingFilters
      key={["q", "city", "state", "min", "max", "minArea", "maxArea"].map((k) => searchParams.get(k)).join("|")}
      params={searchParams}
      onChange={update}
    />
  );

  return (
    <div className="container-page py-10">
      <SectionHeading
        as="h1"
        title={query.city ? `${heading} in ${query.city}` : heading}
        description="Filter by location, budget and size to find the right fit."
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="card sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto p-5">{filters}</div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold" aria-live="polite">
              {isLoading ? "Finding properties…" : isError ? "" : `${data?.total ?? 0} ${data?.total === 1 ? "property" : "properties"}`}
              {isFetching && !isLoading && <Spinner label="Updating results" className="ml-2" />}
            </p>
            <div className="flex w-full gap-3 sm:w-auto">
              <Button variant="outline" className="flex-1 lg:hidden" onClick={() => setDrawerOpen(true)}>
                <SlidersHorizontal className="h-4 w-4" />
                Filters{active.length > 0 && ` (${active.length})`}
              </Button>
              <div className="flex-1 sm:w-52 sm:flex-none">
                <Select
                  label="Sort by"
                  hideLabel
                  options={SORT_OPTIONS}
                  value={searchParams.get("sort") ?? "newest"}
                  onChange={(e) => update({ sort: e.target.value === "newest" ? undefined : e.target.value })}
                />
              </div>
            </div>
          </div>

          {active.length > 0 && (
            <ul className="mt-4 flex flex-wrap items-center gap-2">
              {active.map(({ key, value }) => (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => update({ [key]: undefined })}
                    aria-label={`Remove filter ${chipLabel(key, value)}`}
                    className="flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold hover:border-text-muted"
                  >
                    {chipLabel(key, value)} <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={clearAll} className="px-1 text-xs font-semibold text-primary underline">
                  Clear all
                </button>
              </li>
            </ul>
          )}

          <div className="mt-6">
            <h2 className="sr-only">Results</h2>
            {isError ? (
              <ErrorState onRetry={() => refetch()} />
            ) : !isLoading && listings.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No properties found"
                description="Nothing matches these filters yet. Try widening your search."
                action={(active.length > 0 || page > 1) && <Button onClick={clearAll}>Clear filters</Button>}
              />
            ) : (
              <div className={`grid gap-6 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${isPlaceholderData ? "opacity-60" : ""}`}>
                {isLoading
                  ? Array.from({ length: 6 }, (_, i) => <ListingCardSkeleton key={i} />)
                  : listings.map((listing, i) => (
                      <FadeIn key={listing.id} delay={(i % 3) * 0.05}>
                        <ListingCard listing={listing} />
                      </FadeIn>
                    ))}
              </div>
            )}
          </div>

          {!isError && totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-4">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <span className="text-sm text-text-muted">Page {page} of {totalPages}</span>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => goToPage(page + 1)}>
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </nav>
          )}
        </div>
      </div>

      <Modal variant="drawer" title="Filters" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        {filters}
        <Button fullWidth className="mt-4" onClick={() => setDrawerOpen(false)}>
          Show {data?.total ?? ""} results
        </Button>
      </Modal>
    </div>
  );
}
