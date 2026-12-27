"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getStats } from "@/lib/api/admin";
import { fullName } from "@/lib/api/types";
import { formatDate } from "@/lib/utils/format";
import { PageTitle, StatCard } from "@/components/dashboard/DashboardShell";
import { ErrorState } from "@/components/ui/EmptyState";
import { FadeIn } from "@/components/ui/FadeIn";
import { RowsSkeleton, StatsSkeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";

function Panel({ title, empty, children }: { title: string; empty: boolean; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 font-heading text-xl font-semibold">{title}</h2>
      <ul className="card divide-y divide-border">{empty ? <li className="p-4 text-sm text-text-muted">Nothing yet.</li> : children}</ul>
    </section>
  );
}

export function AdminOverview() {
  const { data, isError, refetch } = useQuery({ queryKey: ["admin", "stats"], queryFn: getStats });

  return (
    <>
      <PageTitle title="Admin overview" />
      {!data ? (
        isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : (
          <div className="space-y-6">
            <StatsSkeleton count={6} />
            <RowsSkeleton />
          </div>
        )
      ) : (
        <FadeIn>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <StatCard label="Users" value={data.userCount} href="/admin/users" />
            <StatCard label="Listings" value={data.listingCount} href="/admin/listings" />
            <StatCard label="Published" value={data.publishedCount} href="/admin/listings?status=PUBLISHED" />
            <StatCard label="Drafts" value={data.draftCount} href="/admin/listings?status=DRAFT" />
            <StatCard label="Suspended" value={data.suspendedCount} href="/admin/listings?status=SUSPENDED" />
            <StatCard label="Pending reports" value={data.pendingReports} href="/admin/reports?status=PENDING" />
          </div>
          <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-2">
            <Panel title="Recent registrations" empty={!data.recentUsers.length}>
              {data.recentUsers.map((user) => (
                <li key={user.id} className="flex items-center justify-between gap-3 p-4 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{fullName(user)}</span>
                    <span className="block truncate text-xs text-text-muted">{user.email}</span>
                  </span>
                  <span className="shrink-0 text-xs text-text-muted">{formatDate(user.createdAt)}</span>
                </li>
              ))}
            </Panel>
            <Panel title="Recent listing activity" empty={!data.recentListings.length}>
              {data.recentListings.map((listing) => (
                <li key={listing.id}>
                  <Link href={`/listings/${listing.id}`} className="flex items-center justify-between gap-3 p-4 text-sm hover:bg-surface-muted">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{listing.title}</span>
                      <span className="text-xs text-text-muted">{listing.city} · {formatDate(listing.updatedAt)}</span>
                    </span>
                    <StatusBadge status={listing.status} />
                  </Link>
                </li>
              ))}
            </Panel>
            <Panel title="Admin actions" empty={!data.recentActions.length}>
              {data.recentActions.map((action) => (
                <li key={action.id} className="p-4 text-sm">
                  <span className="font-semibold">{action.action.replace(/_/g, " ").toLowerCase()}</span>
                  <span className="block text-xs text-text-muted">
                    {fullName(action.admin)} · {formatDate(action.createdAt)}
                    {action.reason && ` · ${action.reason}`}
                  </span>
                </li>
              ))}
            </Panel>
          </div>
        </FadeIn>
      )}
    </>
  );
}
