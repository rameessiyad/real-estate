import { Suspense } from "react";
import { MyListings } from "@/components/dashboard/MyListings";
import { RowsSkeleton } from "@/components/ui/Skeleton";

export default function Page() {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <MyListings />
    </Suspense>
  );
}
