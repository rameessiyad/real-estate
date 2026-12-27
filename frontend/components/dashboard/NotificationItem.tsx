import Link from "next/link";
import type { Notification } from "@/lib/api/dashboard";
import { formatDate } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

const DESTINATION: Record<string, string> = {
  CONTACT_REQUEST: "/dashboard/inquiries",
  LISTING_LIKED: "/dashboard/listings",
  LISTING_WISHLISTED: "/dashboard/listings",
};

export function NotificationItem({ item, onOpen }: { item: Notification; onOpen: () => void }) {
  return (
    <li>
      <Link
        href={DESTINATION[item.type] ?? "/dashboard/notifications"}
        onClick={onOpen}
        className="flex gap-3 p-4 hover:bg-surface-muted"
      >
        <span aria-hidden className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", !item.isRead && "bg-primary")} />
        <span className="min-w-0">
          <span className={cn("block text-sm", item.isRead ? "font-medium" : "font-bold")}>
            {item.title}
            {!item.isRead && <span className="sr-only"> (unread)</span>}
          </span>
          <span className="block text-sm text-text-muted">{item.message}</span>
          <span className="text-xs text-text-muted">{formatDate(item.createdAt)}</span>
        </span>
      </Link>
    </li>
  );
}
