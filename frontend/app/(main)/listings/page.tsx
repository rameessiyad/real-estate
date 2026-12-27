import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingsExplorer } from "@/components/listings/ListingsExplorer";

export const metadata: Metadata = { title: "Properties" };

export default function ListingsPage() {
  // useSearchParams needs a Suspense boundary.
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ListingsExplorer />
    </Suspense>
  );
}
