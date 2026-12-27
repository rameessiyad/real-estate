"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { PROPERTY_TYPE_OPTIONS } from "@/lib/constants/listings";
import { normalisePlace } from "@/lib/listing-search";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "buy", label: "Buy" },
  { value: "rent", label: "Rent" },
];

export function HeroSearch() {
  const router = useRouter();
  const [type, setType] = useState("buy");

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams({ type });
    const city = normalisePlace(String(form.get("city")));
    const property = String(form.get("property"));
    const max = String(form.get("max"));
    if (city) params.set("city", city);
    if (property) params.set("property", property);
    if (max) params.set("max", max);
    router.push(`/listings?${params}`);
  }

  return (
    <form onSubmit={onSubmit} role="search" className="card p-4 shadow-xl sm:p-6">
      <div className="mb-4 inline-flex rounded-md bg-surface-muted p-1" role="group" aria-label="Listing type">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={type === tab.value}
            onClick={() => setType(tab.value)}
            className={cn(
              "rounded px-6 py-1.5 text-sm font-semibold text-text-muted transition-colors",
              type === tab.value && "bg-surface text-text shadow-sm",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-end">
        <Input name="city" label="City" placeholder="e.g. Kochi" icon={<MapPin className="h-4 w-4" />} />
        <Select
          name="property"
          label="Property type"
          options={[{ value: "", label: "Any type" }, ...PROPERTY_TYPE_OPTIONS]}
        />
        <Input
          name="max"
          label={type === "rent" ? "Max monthly rent (₹)" : "Max price (₹)"}
          type="number"
          min={1}
          placeholder="No limit"
        />
        <Button type="submit">
          <Search className="h-4 w-4" /> Search
        </Button>
      </div>
    </form>
  );
}
