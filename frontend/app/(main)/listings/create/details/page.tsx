import { redirect } from "next/navigation";

import { CreateListingForm } from "@/components/listings/CreateListingForm";

export default async function CreateListingDetailsPage({
  searchParams,
}: {
  searchParams: Promise<{
    listingType?: string;
    propertyType?: string;
  }>;
}) {
  const { listingType, propertyType } = await searchParams;

  if (!listingType || !propertyType) {
    redirect("/listings/create");
  }

  return (
    <main className="min-h-screen overflow-hidden bg-bg px-4 py-8 sm:px-6 lg:px-12 lg:py-14">
      <div className="mx-auto max-w-4xl">
        <CreateListingForm
          listingType={listingType}
          propertyType={propertyType}
        />
      </div>
    </main>
  );
}
