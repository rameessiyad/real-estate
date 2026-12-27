import { Hero } from "@/components/home/Hero";
import { Categories } from "@/components/home/Categories";
import { LatestListings } from "@/components/home/LatestListings";
import { HowItWorks, WhyHomely, CallToAction } from "@/components/home/Sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Categories />
      <LatestListings />
      <HowItWorks />
      <WhyHomely />
      <CallToAction />
    </>
  );
}
