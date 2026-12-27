// Server-only: anonymous reads of public data for metadata, structured data and
// the sitemap. No cookies are sent, so only publicly visible listings come back.
import type { Listing, ListingDetail } from "@/lib/api/listings";

const API_URL = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function read<T>(path: string, revalidate: number): Promise<T | null> {
  try {
    const key = process.env.INTERNAL_API_KEY;
    const response = await fetch(`${API_URL}${path}`, {
      headers: key ? { "x-internal-key": key } : undefined,
      next: { revalidate },
      signal: AbortSignal.timeout(5000),
    });
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    // The page still renders and loads its data in the browser.
    return null;
  }
}

export async function getPublicListing(id: string) {
  const body = await read<{ data: ListingDetail }>(`/listings/${encodeURIComponent(id)}`, 60);
  return body?.data ?? null;
}

/** Every published listing, for the sitemap (which caps at 50,000 URLs). */
export async function getAllPublicListings() {
  const all: Listing[] = [];
  for (let page = 1; page <= 490; page++) {
    const body = await read<{ data: Listing[]; pagination: { totalPages: number } }>(
      `/listings?limit=100&page=${page}`,
      3600,
    );
    if (!body) break;
    all.push(...body.data);
    if (page >= body.pagination.totalPages) break;
  }
  return all;
}
