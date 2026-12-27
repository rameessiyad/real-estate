import type { Metadata } from "next";
import { NO_INDEX } from "@/lib/site";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { ListingImagesForm } from "@/components/listings/ListingImagesForm";

export const metadata: Metadata = { title: "Add photos", robots: NO_INDEX };

export default async function ListingImagesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="container-page max-w-4xl py-10">
      <RequireAuth>
        <ListingImagesForm listingId={id} />
      </RequireAuth>
    </div>
  );
}
