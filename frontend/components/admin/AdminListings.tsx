"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Building2 } from "lucide-react";
import { getAllListings, moderateListing } from "@/lib/api/admin";
import { fullName } from "@/lib/api/types";
import type { Listing } from "@/lib/api/listings";
import { useAdminAction } from "@/hooks/useAdminAction";
import { useListParams } from "@/hooks/useListParams";
import { PageTitle } from "@/components/dashboard/DashboardShell";
import { ListingRow } from "@/components/dashboard/ListingRow";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog, type Confirmation } from "@/components/ui/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { QueryList } from "@/components/ui/QueryList";
import { SearchForm } from "@/components/ui/SearchForm";
import { Tabs } from "@/components/ui/Tabs";

const TABS = [
  { value: "", label: "All" },
  { value: "PUBLISHED", label: "Published" },
  { value: "DRAFT", label: "Drafts" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "SOLD", label: "Sold" },
  { value: "RENTED", label: "Rented" },
  { value: "ARCHIVED", label: "Archived" },
];

const COPY = {
  suspend: { title: "Suspend listing?", text: "It will be hidden from the public.", button: "Suspend", done: "Listing suspended" },
  restore: { title: "Restore listing?", text: "It returns to the status it had before.", button: "Restore", done: "Listing restored" },
  delete: { title: "Delete listing?", text: "This permanently deletes the listing and its photos.", button: "Delete", done: "Listing deleted" },
};

export function AdminListings() {
  const params = useListParams();
  const action = useAdminAction();
  const [confirm, setConfirm] = useState<Confirmation | null>(null);
  const filters = { q: params.get("q") || undefined, status: params.get("status") || undefined, page: params.page };
  const query = useQuery({
    queryKey: ["admin", "listings", filters],
    queryFn: () => getAllListings(filters),
    placeholderData: keepPreviousData,
  });

  function ask(listing: Listing, kind: keyof typeof COPY) {
    const copy = COPY[kind];
    setConfirm({
      title: copy.title,
      description: `“${listing.title}”: ${copy.text}`,
      action: copy.button,
      danger: kind !== "restore",
      withReason: kind !== "restore",
      onConfirm: (reason) => action.mutateAsync({ run: () => moderateListing(listing.id, kind, reason), done: copy.done }),
    });
  }

  return (
    <>
      <PageTitle title="Properties" />
      <Tabs label="Status" tabs={TABS} value={params.get("status")} onChange={(status) => params.set({ status })} />
      <div className="my-4">
        <SearchForm label="Search by title or city" value={params.get("q")} onSearch={(q) => params.set({ q })} />
      </div>
      <QueryList
        query={{ ...query, data: query.data?.items }}
        empty={{ icon: Building2, title: "No properties found", description: "Try another tab or search." }}
      >
        {(items) => (
          <ul className="space-y-3">
            {items.map((listing) => (
              <ListingRow key={listing.id} listing={listing} meta={fullName(listing.owner)}>
                <ButtonLink size="sm" variant="secondary" href={`/listings/${listing.id}`}>View</ButtonLink>
                <Button size="sm" variant="outline" onClick={() => ask(listing, listing.status === "SUSPENDED" ? "restore" : "suspend")}>
                  {listing.status === "SUSPENDED" ? "Restore" : "Suspend"}
                </Button>
                <Button size="sm" variant="ghost" className="text-danger" onClick={() => ask(listing, "delete")}>Delete</Button>
              </ListingRow>
            ))}
          </ul>
        )}
      </QueryList>
      <Pagination page={params.page} totalPages={query.data?.totalPages ?? 1} onChange={params.setPage} />
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
