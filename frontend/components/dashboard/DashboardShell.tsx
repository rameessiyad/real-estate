"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Bell, Building2, Flag, Heart, LayoutDashboard, Menu, MessageSquare, Settings, UserRound, Users,
  type LucideIcon,
} from "lucide-react";
import { getDashboard } from "@/lib/api/dashboard";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";

interface Item {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: "newInquiries" | "unreadNotifications";
}

const MENUS: Record<"user" | "admin", Item[]> = {
  user: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/listings", label: "My listings", icon: Building2 },
    { href: "/dashboard/wishlist", label: "Saved", icon: Heart },
    { href: "/dashboard/inquiries", label: "Inquiries", icon: MessageSquare, badge: "newInquiries" },
    { href: "/dashboard/notifications", label: "Notifications", icon: Bell, badge: "unreadNotifications" },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
    { href: "/dashboard/settings", label: "Settings", icon: Settings },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/listings", label: "Properties", icon: Building2 },
    { href: "/admin/reports", label: "Reports", icon: Flag },
  ],
};

export function DashboardShell({ area, children }: { area: "user" | "admin"; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { data: summary } = useQuery({
    queryKey: ["dashboard"],
    queryFn: getDashboard,
    enabled: area === "user",
    refetchInterval: 60_000,
  });

  const items = MENUS[area];
  const isActive = (href: string) =>
    href === items[0].href ? pathname === href : pathname.startsWith(href);
  const current = items.find((item) => isActive(item.href));

  const menu = (scope: string) => (
    <ul className="space-y-1">
      {items.map(({ href, label, icon: Icon, badge }) => (
        <li key={href}>
          <Link
            href={href}
            onClick={() => setOpen(false)}
            aria-current={isActive(href) ? "page" : undefined}
            className={cn(
              "relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold text-text-muted hover:text-text",
              isActive(href) && "text-text",
            )}
          >
            {isActive(href) && (
              <motion.span layoutId={scope} className="absolute inset-0 rounded-md bg-surface-muted" transition={{ duration: 0.2 }} />
            )}
            <Icon aria-hidden className="relative h-4.5 w-4.5" />
            <span className="relative flex-1">{label}</span>
            {badge && !!summary?.[badge] && (
              <span className="relative rounded bg-primary px-1.5 text-xs text-on-primary">{summary[badge]}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="container-page py-6 lg:py-10">
      <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10">
        <aside>
          <Button variant="outline" fullWidth className="justify-start lg:hidden" onClick={() => setOpen(true)}>
            <Menu className="h-4 w-4" /> {current?.label ?? "Menu"}
          </Button>
          <nav aria-label={area === "admin" ? "Admin" : "Dashboard"} className="sticky top-24 hidden lg:block">
            {menu(`${area}-desktop`)}
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
      <Modal variant="drawer" title={area === "admin" ? "Admin" : "Dashboard"} open={open} onClose={() => setOpen(false)}>
        <nav>{menu(`${area}-mobile`)}</nav>
      </Modal>
    </div>
  );
}

export function PageTitle({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-text-muted">{description}</p>}
      </div>
      {action}
    </header>
  );
}

export function StatCard({ label, value, href }: { label: string; value: number; href?: string }) {
  const body = (
    <>
      <p className="text-sm text-text-muted">{label}</p>
      <p className="mt-1 font-heading text-3xl font-semibold">{value.toLocaleString("en-IN")}</p>
    </>
  );
  return href ? (
    <Link href={href} className="card block p-5 transition-colors hover:border-primary">{body}</Link>
  ) : (
    <div className="card p-5">{body}</div>
  );
}
