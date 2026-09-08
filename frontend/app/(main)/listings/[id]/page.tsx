import { ListingDetail } from "@/components/listings/ListingDetail";

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="min-h-screen bg-bg px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-7xl">
        <ListingDetail listingId={id} />
      </div>
    </main>
  );
}
