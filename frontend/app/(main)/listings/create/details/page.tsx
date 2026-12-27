import type { Metadata } from "next";
import { NO_INDEX } from "@/lib/site";
import { redirect } from "next/navigation";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { CreateListingForm } from "@/components/listings/CreateListingForm";
import { LISTING_TYPE_OPTIONS, PROPERTY_TYPE_OPTIONS } from "@/lib/constants/listings";

export const metadata: Metadata = { title: "Property details", robots: NO_INDEX };

export default async function CreateListingDetailsPage({
  searchParams,
}: {
  searchParams: Promise<{ listingType?: string; propertyType?: string }>;
}) {
  const { listingType, propertyType } = await searchParams;

  if (
    !listingType ||
    !propertyType ||
    !LISTING_TYPE_OPTIONS.some((o) => o.value === listingType) ||
    !PROPERTY_TYPE_OPTIONS.some((o) => o.value === propertyType)
  ) {
    redirect("/listings/create");
  }

  return (
    <div className="container-page max-w-4xl py-10">
      <RequireAuth>
        <CreateListingForm listingType={listingType} propertyType={propertyType} />
      </RequireAuth>
    </div>
  );
}
