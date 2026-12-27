"use client";

import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2 } from "lucide-react";
import { deleteListing, getMyListings, setListingStatus } from "@/lib/api/dashboard";
import type { Listing, ListingStatus } from "@/lib/api/listings";
import { errorMessage } from "@/lib/utils/format";
import { useListParams } from "@/hooks/useListParams";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog, type Confirmation } from "@/components/ui/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { QueryList } from "@/components/ui/QueryList";
import { SearchForm } from "@/components/ui/SearchForm";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { PostListingButton } from "@/components/listings/PostListingButton";
import { PageTitle } from "./DashboardShell";
import { ListingRow } from "./ListingRow";

const TABS = [
  { value: "", label: "All" },
  { value: "DRAFT", label: "Drafts" },
  { value: "PUBLISHED", label: "Published" },
  { value: "SOLD", label: "Sold" },
  { value: "RENTED", label: "Rented" },
  { value: "ARCHIVED", label: "Archived" },
  { value: "SUSPENDED", label: "Suspended" },
];

export function MyListings() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const params = useListParams();
  const [confirm, setConfirm] = useState<Confirmation | null>(null);
  const filters = { q: params.get("q") || undefined, status: params.get("status") || undefined, page: params.page };

  const query = useQuery({
    queryKey: ["listings", "mine", filters],
    queryFn: () => getMyListings(filters),
    placeholderData: keepPreviousData,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["listings"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };
  const change = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ListingStatus }) => setListingStatus(id, status),
    onSuccess: () => toast("Listing updated"),
    onError: (error) => toast(errorMessage(error), "error"),
    onSettled: refresh,
  });
  const remove = useMutation({
    mutationFn: deleteListing,
    onSuccess: () => toast("Listing deleted"),
    onError: (error) => toast(errorMessage(error), "error"),
    onSettled: refresh,
  });

  function actions(listing: Listing) {
    const to = (status: ListingStatus, label: string) => (
      <Button
        size="sm"
        variant="outline"
        loading={change.isPending && change.variables.id === listing.id && change.variables.status === status}
        disabled={change.isPending}
        onClick={() => change.mutate({ id: listing.id, status })}
      >
        {label}
      </Button>
    );
    const { status } = listing;

    return (
      <>
        <ButtonLink size="sm" variant="secondary" href={`/dashboard/listings/${listing.id}/edit`}>Edit</ButtonLink>
        <ButtonLink size="sm" variant="secondary" href={`/listings/${listing.id}/images`}>Photos</ButtonLink>
        {(status === "DRAFT" || status === "ARCHIVED") && to("PUBLISHED", "Publish")}
        {status === "PUBLISHED" && (
          <>
            {listing.listingType === "SALE" ? to("SOLD", "Mark sold") : to("RENTED", "Mark rented")}
            {to("DRAFT", "Unpublish")}
          </>
        )}
        {(status === "SOLD" || status === "RENTED") && to("PUBLISHED", "Relist")}
        {status !== "ARCHIVED" && status !== "SUSPENDED" && to("ARCHIVED", "Archive")}
        <Button
          size="sm"
          variant="ghost"
          className="text-danger"
          onClick={() =>
            setConfirm({
              title: "Delete listing?",
              description: `“${listing.title}” and its photos will be permanently deleted.`,
              action: "Delete",
              danger: true,
              onConfirm: () => remove.mutateAsync(listing.id),
            })
          }
        >
          Delete
        </Button>
      </>
    );
  }

  return (
    <>
      <PageTitle title="My listings" action={<PostListingButton />} />
      <Tabs label="Status" tabs={TABS} value={params.get("status")} onChange={(status) => params.set({ status })} />
      <div className="my-4">
        <SearchForm label="Search your listings by title" value={params.get("q")} onSearch={(q) => params.set({ q })} />
      </div>
      <QueryList
        query={{ ...query, data: query.data?.items }}
        empty={{
          icon: Building2,
          title: filters.q || filters.status ? "No matching listings" : "No listings yet",
          description: filters.q || filters.status ? "Try another tab or search." : "Add your first property to get started.",
          action: <ButtonLink href="/listings/create">List a property</ButtonLink>,
        }}
      >
        {(items) => (
          <ul className={`space-y-3 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
            {items.map((listing) => (
              <ListingRow key={listing.id} listing={listing}>{actions(listing)}</ListingRow>
            ))}
          </ul>
        )}
      </QueryList>
      <Pagination page={params.page} totalPages={query.data?.totalPages ?? 1} onChange={params.setPage} />
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
