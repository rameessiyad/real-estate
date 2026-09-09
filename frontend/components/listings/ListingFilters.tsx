"use client";

import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";

import type { ListingsQuery } from "@/lib/api/listings";

const propertyTypes = ["Apartment", "Villa", "House", "Plot", "Commercial"];

interface ListingFiltersProps {
  filters: ListingsQuery;
  onChange: (next: Partial<ListingsQuery>) => void;
}

export function ListingFilters({ filters, onChange }: ListingFiltersProps) {
  const activeFilters = [
    filters.listingType,
    filters.propertyType,
    filters.minPrice,
    filters.maxPrice,
    filters.bedrooms,
    filters.search,
  ].filter(Boolean).length;

  const clearFilters = () => {
    onChange({
      search: undefined,
      listingType: undefined,
      propertyType: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      bedrooms: undefined,
    });
  };

  return (
    <div className="rounded-3xl border border-border bg-surface p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
            <SlidersHorizontal className="h-4 w-4 text-primary" />
          </div>

          <div>
            <p className="text-sm font-bold text-text">Filters</p>

            <p className="text-xs text-text-muted">Refine your search</p>
          </div>
        </div>

        {activeFilters > 0 && (
          <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold text-white">
            {activeFilters}
          </span>
        )}
      </div>

      {/* Search */}
      <div className="mt-6">
        <label className="text-xs font-semibold uppercase tracking-wide text-text-muted">
          Search
        </label>

        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />

          <input
            type="text"
            placeholder="Title or city..."
            value={filters.search ?? ""}
            onChange={(event) => {
              const value = event.target.value;

              onChange({
                search: value || undefined,
              });
            }}
            className="h-11 w-full rounded-xl border border-border bg-bg pl-10 pr-3 text-sm text-text outline-none transition-all placeholder:text-text-muted/60 hover:border-text-muted focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>
      </div>

      {/* Buy / Rent */}
      <div className="mt-6">
        <label className="text-xs font-semibold uppercase tracking-wide text-text-muted">
          Looking for
        </label>

        <div className="mt-2 grid grid-cols-2 gap-2">
          {(["SALE", "RENT"] as const).map((type) => {
            const active = filters.listingType === type;

            return (
              <button
                key={type}
                type="button"
                onClick={() =>
                  onChange({
                    listingType: active ? undefined : type,
                  })
                }
                className={`h-11 rounded-xl border text-sm font-semibold transition-all ${
                  active
                    ? "border-primary bg-primary text-white shadow-md shadow-primary/15"
                    : "border-border bg-bg text-text hover:border-primary/40 hover:text-primary"
                }`}
              >
                {type === "SALE" ? "Buy" : "Rent"}
              </button>
            );
          })}
        </div>
      </div>

      {/* Property type */}
      <div className="mt-6">
        <label className="text-xs font-semibold uppercase tracking-wide text-text-muted">
          Property type
        </label>

        <select
          value={filters.propertyType ?? ""}
          onChange={(event) =>
            onChange({
              propertyType: event.target.value || undefined,
            })
          }
          className="mt-2 h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none transition-all hover:border-text-muted focus:border-primary focus:ring-2 focus:ring-primary/10"
        >
          <option value="">Any type</option>

          {propertyTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {/* Price */}
      <div className="mt-6">
        <label className="text-xs font-semibold uppercase tracking-wide text-text-muted">
          Price range
        </label>

        <div className="mt-2 grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice ?? ""}
            onChange={(event) =>
              onChange({
                minPrice: event.target.value
                  ? Number(event.target.value)
                  : undefined,
              })
            }
            className="h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none transition-all placeholder:text-text-muted/60 hover:border-text-muted focus:border-primary focus:ring-2 focus:ring-primary/10"
          />

          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice ?? ""}
            onChange={(event) =>
              onChange({
                maxPrice: event.target.value
                  ? Number(event.target.value)
                  : undefined,
              })
            }
            className="h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none transition-all placeholder:text-text-muted/60 hover:border-text-muted focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>
      </div>

      {/* Bedrooms */}
      <div className="mt-6">
        <label className="text-xs font-semibold uppercase tracking-wide text-text-muted">
          Bedrooms
        </label>

        <div className="mt-2 grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, "5+"].map((bed) => {
            const value = bed === "5+" ? 5 : Number(bed);

            const active = filters.bedrooms === value;

            return (
              <button
                key={bed}
                type="button"
                onClick={() =>
                  onChange({
                    bedrooms: active ? undefined : value,
                  })
                }
                className={`h-10 rounded-xl border text-xs font-semibold transition-all ${
                  active
                    ? "border-primary bg-primary text-white shadow-md shadow-primary/10"
                    : "border-border bg-bg text-text hover:border-primary/40 hover:text-primary"
                }`}
              >
                {bed}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clear filters */}
      {activeFilters > 0 && (
        <button
          type="button"
          onClick={clearFilters}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-bg py-2.5 text-sm font-semibold text-text-muted transition-all hover:border-danger/30 hover:text-danger"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear filters
        </button>
      )}
    </div>
  );
}
