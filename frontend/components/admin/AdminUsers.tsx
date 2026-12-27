"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { getUser, getUsers, setUserSuspended, type AdminUser } from "@/lib/api/admin";
import { fullName } from "@/lib/api/types";
import { formatDate } from "@/lib/utils/format";
import { useAdminAction } from "@/hooks/useAdminAction";
import { useListParams } from "@/hooks/useListParams";
import { PageTitle } from "@/components/dashboard/DashboardShell";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog, type Confirmation } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { QueryList } from "@/components/ui/QueryList";
import { SearchForm } from "@/components/ui/SearchForm";
import { RowsSkeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";

function UserDetails({ id }: { id: string }) {
  const { data, isError } = useQuery({ queryKey: ["admin", "user", id], queryFn: () => getUser(id) });
  if (isError) return <p className="text-sm text-danger">Couldn&apos;t load this user.</p>;
  if (!data) return <RowsSkeleton rows={2} />;

  const rows = [
    ["Email", data.email],
    ["Username", data.profile?.username],
    ["Phone", data.profile?.phone],
    ["Location", data.profile?.location],
    ["Sign-in", data.provider === "GOOGLE" ? "Google" : "Email and password"],
    ["Joined", formatDate(data.createdAt)],
    ["Listings", data._count?.listings],
    ["Reports against", data._count?.reportsAgainst],
  ];

  return (
    <div className="space-y-4 text-sm">
      <dl className="grid grid-cols-2 gap-3">
        {rows.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-text-muted">{label}</dt>
            <dd className="break-words font-semibold">{value ?? "—"}</dd>
          </div>
        ))}
      </dl>
      {data.profile?.bio && <p className="text-text-muted">{data.profile.bio}</p>}
      {data.listings.length > 0 && (
        <ul className="divide-y divide-border border-t border-border">
          {data.listings.map((listing) => (
            <li key={listing.id}>
              <Link href={`/listings/${listing.id}`} className="flex justify-between gap-3 py-2 hover:text-primary">
                <span className="truncate">{listing.title}</span>
                <StatusBadge status={listing.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AdminUsers() {
  const params = useListParams();
  const action = useAdminAction();
  const [viewing, setViewing] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirmation | null>(null);
  const filters = { search: params.get("q") || undefined, page: params.page };
  const query = useQuery({
    queryKey: ["admin", "users", filters],
    queryFn: () => getUsers(filters),
    placeholderData: keepPreviousData,
  });

  function toggle(user: AdminUser) {
    const suspend = user.status === "ACTIVE";
    setConfirm({
      title: suspend ? "Suspend user?" : "Reactivate user?",
      description: suspend
        ? `${fullName(user)} will be signed out and their listings hidden.`
        : `${fullName(user)} will be able to sign in again.`,
      action: suspend ? "Suspend" : "Reactivate",
      danger: suspend,
      withReason: suspend,
      onConfirm: (reason) =>
        action.mutateAsync({
          run: () => setUserSuspended(user.id, suspend, reason),
          done: suspend ? "User suspended" : "User reactivated",
        }),
    });
  }

  return (
    <>
      <PageTitle title="Users" />
      <div className="mb-4">
        <SearchForm label="Search by email or username" value={params.get("q")} onSearch={(q) => params.set({ q })} />
      </div>
      <QueryList
        query={{ ...query, data: query.data?.items }}
        empty={{ icon: Users, title: "No users found", description: "Try a different search." }}
      >
        {(items) => (
          <ul className="space-y-3">
            {items.map((user) => (
              <li key={user.id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <Avatar name={fullName(user)} src={user.profile?.profileImage} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{fullName(user)}</p>
                  <p className="truncate text-sm text-text-muted">{user.email} · {user._count?.listings ?? 0} listings</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {user.role === "ADMIN" && <StatusBadge status="ADMIN" />}
                  <StatusBadge status={user.status} />
                  <Button size="sm" variant="secondary" onClick={() => setViewing(user.id)}>Details</Button>
                  {user.role !== "ADMIN" && user.status !== "DELETED" && (
                    <Button size="sm" variant="outline" onClick={() => toggle(user)}>
                      {user.status === "ACTIVE" ? "Suspend" : "Reactivate"}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </QueryList>
      <Pagination page={params.page} totalPages={query.data?.totalPages ?? 1} onChange={params.setPage} />
      <Modal title="User details" open={!!viewing} onClose={() => setViewing(null)}>
        {viewing && <UserDetails id={viewing} />}
      </Modal>
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
