import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { ListingDetail } from "@/components/listings/ListingDetail";
import { getPublicListing } from "@/lib/server-listings";
import { pageMetadata } from "@/lib/site";
import { listingJsonLd } from "@/lib/structured-data";
import { formatPrice, propertyTypeLabel } from "@/lib/utils/format";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const listing = await getPublicListing(id);
  // Missing, private or unreachable: the browser decides what to show.
  if (!listing) return { title: "Property", robots: { index: false } };

  const summary = `${propertyTypeLabel(listing.propertyType)} for ${listing.listingType === "RENT" ? "rent" : "sale"} in ${listing.city}, ${formatPrice(listing.price)}. ${listing.description}`
    .replace(/\s+/g, " ");

  return pageMetadata({
    title: `${listing.title} in ${listing.city}`,
    description: summary.length > 160 ? `${summary.slice(0, 157)}…` : summary,
    path: `/listings/${listing.id}`,
    image: listing.images[0]?.url,
  });
}

export default async function ListingDetailPage({ params }: Props) {
  const { id } = await params;
  const listing = await getPublicListing(id);

  // The phone number stays out of the HTML that crawlers index; the browser fetches it.
  const initial = listing && {
    ...listing,
    owner: { ...listing.owner, profile: listing.owner.profile && { ...listing.owner.profile, phone: null } },
  };

  return (
    <div className="container-page py-6 sm:py-8">
      {listing && <JsonLd data={listingJsonLd(listing)} />}
      <ListingDetail key={id} listingId={id} initialData={initial ?? undefined} />
    </div>
  );
}
