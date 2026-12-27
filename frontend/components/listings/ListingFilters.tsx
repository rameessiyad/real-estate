"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { PROPERTY_TYPE_OPTIONS } from "@/lib/constants/listings";
import { cn } from "@/lib/utils";

export type FilterUpdates = Record<string, string | undefined>;

interface ListingFiltersProps {
  params: { get(name: string): string | null };
  onChange: (updates: FilterUpdates) => void;
}

function Segmented({
  label,
  value,
  options,
  onSelect,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onSelect: (value: string | undefined) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      <div className="flex gap-1 rounded-md bg-surface-muted p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onSelect(option.value || undefined)}
            className={cn(
              "h-9 flex-1 rounded text-sm font-semibold text-text-muted",
              value === option.value && "bg-surface text-text shadow-sm",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const countOptions = (values: number[]) => [
  { value: "", label: "Any" },
  ...values.map((n) => ({ value: String(n), label: `${n}+` })),
];

export function ListingFilters({ params, onChange }: ListingFiltersProps) {
  // Typed fields apply on submit; buttons and selects apply immediately.
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    onChange({
      q: text("q") || undefined,
      city: text("city") || undefined,
      state: text("state") || undefined,
      min: text("min") || undefined,
      max: text("max") || undefined,
      minArea: text("minArea") || undefined,
      maxArea: text("maxArea") || undefined,
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Segmented
        label="Looking to"
        value={params.get("type") ?? ""}
        options={[{ value: "", label: "All" }, { value: "buy", label: "Buy" }, { value: "rent", label: "Rent" }]}
        onSelect={(type) => onChange({ type })}
      />
      <Select
        label="Property type"
        options={[{ value: "", label: "Any type" }, ...PROPERTY_TYPE_OPTIONS]}
        value={params.get("property") ?? ""}
        onChange={(e) => onChange({ property: e.target.value || undefined })}
      />
      <Input name="q" label="Keyword" type="search" maxLength={100} placeholder="e.g. garden, sea view" defaultValue={params.get("q") ?? ""} />
      <Input name="city" label="City" placeholder="e.g. Kochi" defaultValue={params.get("city") ?? ""} />
      <Input name="state" label="State" placeholder="e.g. Kerala" defaultValue={params.get("state") ?? ""} />
      <div className="grid grid-cols-2 gap-3">
        <Input name="min" label="Min price (₹)" type="number" min={1} placeholder="Any" defaultValue={params.get("min") ?? ""} />
        <Input name="max" label="Max price (₹)" type="number" min={1} placeholder="Any" defaultValue={params.get("max") ?? ""} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input name="minArea" label="Min sq ft" type="number" min={1} placeholder="Any" defaultValue={params.get("minArea") ?? ""} />
        <Input name="maxArea" label="Max sq ft" type="number" min={1} placeholder="Any" defaultValue={params.get("maxArea") ?? ""} />
      </div>
      <Button type="submit" variant="outline" fullWidth>Apply search</Button>
      <Segmented
        label="Bedrooms"
        value={params.get("beds") ?? ""}
        options={countOptions([1, 2, 3, 4, 5])}
        onSelect={(beds) => onChange({ beds })}
      />
      <Segmented
        label="Bathrooms"
        value={params.get("baths") ?? ""}
        options={countOptions([1, 2, 3, 4])}
        onSelect={(baths) => onChange({ baths })}
      />
    </form>
  );
}
