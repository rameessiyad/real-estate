import { Hero } from "@/components/home/Hero";
import { AnimatedStats } from "@/components/home/AnimatedStats";
import { FeaturedListings } from "@/components/home/FeaturedListings";

export default function HomePage() {
  return (
    <>
      <Hero />
      <AnimatedStats />
      <FeaturedListings />
    </>
  );
}
