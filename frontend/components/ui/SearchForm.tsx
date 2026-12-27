"use client";

import { Search } from "lucide-react";
import { Button } from "./Button";

export function SearchForm({ label, value, onSearch }: { label: string; value: string; onSearch: (value: string) => void }) {
  return (
    <form
      role="search"
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(String(new FormData(event.currentTarget).get("q")).trim());
      }}
    >
      <input key={value} name="q" type="search" defaultValue={value} maxLength={100} aria-label={label} placeholder={label} className="control" />
      <Button type="submit" variant="outline" aria-label="Search">
        <Search className="h-4 w-4" />
      </Button>
    </form>
  );
}
