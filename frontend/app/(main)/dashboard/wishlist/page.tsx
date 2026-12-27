import { Suspense } from "react";
import { SavedProperties } from "@/components/dashboard/SavedProperties";
import { RowsSkeleton } from "@/components/ui/Skeleton";

export default function Page() {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <SavedProperties />
    </Suspense>
  );
}
