import type { Metadata } from "next";
import { NO_INDEX } from "@/lib/site";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = { title: "Dashboard", robots: NO_INDEX };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <DashboardShell area="user">{children}</DashboardShell>
    </RequireAuth>
  );
}
