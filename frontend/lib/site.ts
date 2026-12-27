import type { Metadata } from "next";

export const SITE_NAME = "Homely";
/** Public origin of this site, used for canonical URLs, the sitemap and link previews. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
export const SITE_DESCRIPTION =
  "Search homes, apartments, villas, land and commercial property for sale or rent, and message owners directly.";

/** Pages behind a login: nothing there for a search engine. */
export const NO_INDEX: Metadata["robots"] = { index: false, follow: false };

/** Title, description, canonical and link-preview tags for one page. */
export function pageMetadata({
  title,
  description,
  path,
  image = "/images/og.jpg",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, title, description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
