import type { MetadataRoute } from "next";
import { getAllPublicListings } from "@/lib/server-listings";
import { SITE_URL } from "@/lib/site";

// Built on request (the API need not be running at build time); data is cached hourly.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const listings = await getAllPublicListings();

  return [
    ...["", "/listings", "/listings?type=buy", "/listings?type=rent"].map((path) => ({
      url: `${SITE_URL}${path}`,
    })),
    ...listings.map((listing) => ({
      url: `${SITE_URL}/listings/${listing.id}`,
      lastModified: listing.updatedAt ?? listing.createdAt,
    })),
  ];
}
