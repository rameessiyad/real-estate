import type { Metadata } from "next";
import { NO_INDEX } from "@/lib/site";
import { Navbar } from "@/components/layout/Navbar";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = { robots: NO_INDEX };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="min-h-[80vh]">
        <RequireAuth role="ADMIN">
          <DashboardShell area="admin">{children}</DashboardShell>
        </RequireAuth>
      </main>
    </>
  );
}
