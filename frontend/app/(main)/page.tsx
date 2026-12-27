import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { Hero } from "@/components/home/Hero";
import { Categories } from "@/components/home/Categories";
import { LatestListings } from "@/components/home/LatestListings";
import { HowItWorks, WhyHomely, CallToAction } from "@/components/home/Sections";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Lets search engines offer a site search box.
const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/listings?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={website} />
      <Hero />
      <Categories />
      <LatestListings />
      <HowItWorks />
      <WhyHomely />
      <CallToAction />
    </>
  );
}
