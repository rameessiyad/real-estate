import Image from "next/image";
import Link from "next/link";
import { ImageIcon } from "lucide-react";
import type { Listing } from "@/lib/api/listings";
import { formatDate, formatPrice } from "@/lib/utils/format";
import { StatusBadge } from "@/components/ui/StatusBadge";

/** A property row shared by the owner and admin lists. */
export function ListingRow({ listing, meta, children }: { listing: Listing; meta?: string; children: React.ReactNode }) {
  const cover = listing.images?.[0]?.url;

  return (
    <li className="card p-4">
      <div className="flex gap-4">
        <div className="relative flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-muted">
          {cover ? (
            <Image src={cover} alt="" fill sizes="96px" className="object-cover" />
          ) : (
            <ImageIcon aria-hidden className="h-5 w-5 text-text-muted" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <StatusBadge status={listing.status} />
          <Link href={`/listings/${listing.id}`} className="mt-1 block truncate font-semibold hover:text-primary">
            {listing.title}
          </Link>
          <p className="truncate text-sm text-text-muted">
            {formatPrice(listing.price)} · {listing.city} · {meta ?? formatDate(listing.createdAt)}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">{children}</div>
    </li>
  );
}
