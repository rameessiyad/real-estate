import { Suspense } from "react";
import { AdminUsers } from "@/components/admin/AdminUsers";
import { RowsSkeleton } from "@/components/ui/Skeleton";

export default function Page() {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <AdminUsers />
    </Suspense>
  );
}
