import { Suspense } from "react";
import { Inquiries } from "@/components/dashboard/Inquiries";
import { RowsSkeleton } from "@/components/ui/Skeleton";

export default function Page() {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <Inquiries />
    </Suspense>
  );
}
