"use client";

import { Bell } from "lucide-react";
import { useListParams } from "@/hooks/useListParams";
import { useNotifications } from "@/hooks/useNotifications";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { QueryList } from "@/components/ui/QueryList";
import { PageTitle } from "./DashboardShell";
import { NotificationItem } from "./NotificationItem";

export function Notifications() {
  const params = useListParams();
  const { query, markRead, markAll } = useNotifications(params.page, 15);

  return (
    <>
      <PageTitle
        title="Notifications"
        action={
          !!query.data?.unread && (
            <Button size="sm" variant="outline" loading={markAll.isPending} onClick={() => markAll.mutate()}>
              Mark all as read
            </Button>
          )
        }
      />
      <QueryList
        query={{ ...query, data: query.data?.items }}
        empty={{ icon: Bell, title: "No notifications", description: "Activity on your account and listings appears here." }}
      >
        {(items) => (
          <ul className="card divide-y divide-border overflow-hidden">
            {items.map((item) => (
              <NotificationItem key={item.id} item={item} onOpen={() => !item.isRead && markRead.mutate(item.id)} />
            ))}
          </ul>
        )}
      </QueryList>
      <Pagination page={params.page} totalPages={query.data?.totalPages ?? 1} onChange={params.setPage} />
    </>
  );
}
