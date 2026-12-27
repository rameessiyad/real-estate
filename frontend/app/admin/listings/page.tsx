import { Suspense } from "react";
import { AdminListings } from "@/components/admin/AdminListings";
import { RowsSkeleton } from "@/components/ui/Skeleton";

export default function Page() {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <AdminListings />
    </Suspense>
  );
}
