import type { Metadata } from "next";
import { ListingDetail } from "@/components/listings/ListingDetail";

export const metadata: Metadata = { title: "Property details" };

export default async function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="container-page py-6 sm:py-8">
      <ListingDetail key={id} listingId={id} />
    </div>
  );
}
