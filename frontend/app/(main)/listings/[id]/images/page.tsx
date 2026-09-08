import { ListingImagesForm } from "@/components/listings/ListingImagesForm";

export default async function ListingImagesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="min-h-screen overflow-hidden bg-bg px-4 py-8 sm:px-6 lg:px-12 lg:py-14">
      <div className="relative mx-auto max-w-5xl">
        {/* Background decoration */}
        <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />

        <div className="pointer-events-none absolute -right-40 bottom-20 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />

        <ListingImagesForm listingId={id} />
      </div>
    </main>
  );
}
