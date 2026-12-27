import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingsExplorer } from "@/components/listings/ListingsExplorer";
import { ListingCardSkeleton } from "@/components/listings/ListingCard";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const type = params.type === "buy" || params.type === "rent" ? params.type : undefined;
  const title = type ? `Properties for ${type === "rent" ? "rent" : "sale"}` : "Properties";
  const metadata = pageMetadata({
    title,
    description: "Browse homes, apartments, villas, land and commercial property. Filter by location, budget and size.",
    path: type ? `/listings?type=${type}` : "/listings",
  });
  // Filtered and paged variants point at the canonical page and aren't indexed themselves.
  const filtered = Object.keys(params).some((key) => key !== "type");
  return filtered ? { ...metadata, robots: { index: false, follow: true } } : metadata;
}

export default function ListingsPage() {
  // useSearchParams needs a Suspense boundary.
  return (
    <Suspense
      fallback={
        <div className="container-page grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => <ListingCardSkeleton key={i} />)}
        </div>
      }
    >
      <ListingsExplorer />
    </Suspense>
  );
}
