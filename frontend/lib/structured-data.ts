import type { ListingDetail } from "@/lib/api/listings";
import { SITE_URL } from "@/lib/site";

const PLACE_TYPES: Record<string, string> = {
  APARTMENT: "Apartment",
  HOUSE: "House",
  VILLA: "House",
};

/** Schema.org description of a listing, built only from what its owner entered. */
export function listingJsonLd(listing: ListingDetail) {
  const url = `${SITE_URL}/listings/${listing.id}`;
  const residence = PLACE_TYPES[listing.propertyType];

  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: listing.title,
    description: listing.description,
    url,
    datePosted: listing.createdAt,
    image: listing.images.map((image) => image.url),
    offers: {
      "@type": "Offer",
      price: Number(listing.price),
      priceCurrency: "INR",
      businessFunction: `http://purl.org/goodrelations/v1#${listing.listingType === "RENT" ? "LeaseOut" : "Sell"}`,
      availability: `https://schema.org/${listing.status === "PUBLISHED" ? "InStock" : "SoldOut"}`,
      url,
    },
    about: {
      "@type": residence ?? "Place",
      address: {
        "@type": "PostalAddress",
        streetAddress: listing.address || undefined,
        addressLocality: listing.city,
        addressRegion: listing.state || undefined,
        addressCountry: listing.country || undefined,
      },
      ...(residence && listing.bedrooms > 0 && { numberOfBedrooms: listing.bedrooms }),
      ...(residence && listing.bathrooms > 0 && { numberOfBathroomsTotal: listing.bathrooms }),
      ...(residence && listing.area && {
        floorSize: { "@type": "QuantitativeValue", value: Number(listing.area), unitCode: "FTK" },
      }),
    },
  };
}
