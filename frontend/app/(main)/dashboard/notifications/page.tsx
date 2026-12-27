import { Suspense } from "react";
import { Notifications } from "@/components/dashboard/Notifications";
import { RowsSkeleton } from "@/components/ui/Skeleton";

export default function Page() {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <Notifications />
    </Suspense>
  );
}
