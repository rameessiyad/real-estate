"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bell } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { RowsSkeleton } from "@/components/ui/Skeleton";
import { NotificationItem } from "@/components/dashboard/NotificationItem";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { query, markRead } = useNotifications(1, 5);
  const unread = query.data?.unread ?? 0;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="sm:relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        className="relative flex h-10 w-10 items-center justify-center rounded-md text-text-muted hover:bg-surface-muted hover:text-text"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute right-0.5 top-0.5 min-w-4 rounded-full bg-danger px-1 text-[10px] font-bold text-white dark:text-black">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.14 }}
            className="card absolute inset-x-3 top-full mt-1 max-h-[70dvh] overflow-y-auto shadow-xl sm:inset-x-auto sm:right-0 sm:mt-2 sm:w-80"
          >
            {query.isLoading ? (
              <div className="p-3"><RowsSkeleton rows={2} /></div>
            ) : query.data?.items.length ? (
              <ul className="divide-y divide-border">
                {query.data.items.map((item) => (
                  <NotificationItem
                    key={item.id}
                    item={item}
                    onOpen={() => {
                      setOpen(false);
                      if (!item.isRead) markRead.mutate(item.id);
                    }}
                  />
                ))}
              </ul>
            ) : (
              <p className="p-6 text-center text-sm text-text-muted">
                {query.isError ? "Couldn't load notifications." : "No notifications yet."}
              </p>
            )}
            <Link href="/dashboard/notifications" onClick={() => setOpen(false)} className="block border-t border-border p-3 text-center text-sm font-semibold text-primary">
              View all
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
