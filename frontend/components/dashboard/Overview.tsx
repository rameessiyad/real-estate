"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getDashboard } from "@/lib/api/dashboard";
import { fullName } from "@/lib/api/types";
import { formatDate, formatPrice } from "@/lib/utils/format";
import { ErrorState } from "@/components/ui/EmptyState";
import { FadeIn } from "@/components/ui/FadeIn";
import { RowsSkeleton, StatsSkeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PostListingButton } from "@/components/listings/PostListingButton";
import { PageTitle, StatCard } from "./DashboardShell";

export function Overview() {
  const { data, isError, refetch } = useQuery({ queryKey: ["dashboard"], queryFn: getDashboard });
  const count = (status: keyof NonNullable<typeof data>["listings"]) => data?.listings[status] ?? 0;

  return (
    <>
      <PageTitle title="Overview" description="Your property activity at a glance." action={<PostListingButton />} />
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
            <StatCard label="Published" value={count("PUBLISHED")} href="/dashboard/listings?status=PUBLISHED" />
            <StatCard label="Drafts" value={count("DRAFT")} href="/dashboard/listings?status=DRAFT" />
            <StatCard label="Sold or rented" value={count("SOLD") + count("RENTED")} href="/dashboard/listings" />
            <StatCard label="Saved properties" value={data.savedCount} href="/dashboard/wishlist" />
            <StatCard label="New inquiries" value={data.newInquiries} href="/dashboard/inquiries" />
            <StatCard label="Inquiries sent" value={data.sentCount} href="/dashboard/inquiries?box=sent" />
          </div>
          {count("SUSPENDED") > 0 && (
            <p className="mt-4 rounded-md bg-danger/10 px-4 py-3 text-sm text-danger">
              {count("SUSPENDED")} of your listings has been suspended by a moderator.{" "}
              <Link href="/dashboard/listings?status=SUSPENDED" className="font-bold underline">Review</Link>
            </p>
          )}

          <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-2">
            <section>
              <h2 className="mb-3 font-heading text-xl font-semibold">Recently updated listings</h2>
              <ul className="card divide-y divide-border">
                {data.recentListings.map((listing) => (
                  <li key={listing.id}>
                    <Link href={`/listings/${listing.id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-surface-muted">
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{listing.title}</span>
                        <span className="text-xs text-text-muted">{formatPrice(listing.price)} · {listing.city}</span>
                      </span>
                      <StatusBadge status={listing.status} />
                    </Link>
                  </li>
                ))}
                {!data.recentListings.length && <li className="p-4 text-sm text-text-muted">You haven&apos;t listed a property yet.</li>}
              </ul>
            </section>
            <section>
              <h2 className="mb-3 font-heading text-xl font-semibold">Recent inquiries</h2>
              <ul className="card divide-y divide-border">
                {data.recentInquiries.map((inquiry) => (
                  <li key={inquiry.id}>
                    <Link href="/dashboard/inquiries" className="block p-4 hover:bg-surface-muted">
                      <span className="flex items-center justify-between gap-3">
                        <span className="truncate text-sm font-semibold">{fullName(inquiry.sender)}</span>
                        <StatusBadge status={inquiry.status} />
                      </span>
                      <span className="block truncate text-xs text-text-muted">
                        {formatDate(inquiry.createdAt)} · {inquiry.listing.title}
                      </span>
                    </Link>
                  </li>
                ))}
                {!data.recentInquiries.length && <li className="p-4 text-sm text-text-muted">No inquiries yet.</li>}
              </ul>
            </section>
          </div>
        </FadeIn>
      )}
    </>
  );
}
