import { Suspense } from "react";
import { AdminReports } from "@/components/admin/AdminReports";
import { RowsSkeleton } from "@/components/ui/Skeleton";

export default function Page() {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <AdminReports />
    </Suspense>
  );
}
