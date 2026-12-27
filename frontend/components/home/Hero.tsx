import Image from "next/image";
import heroImage from "@/public/images/hero-property.jpg";
import { HeroSearch } from "./HeroSearch";

export function Hero() {
  return (
    <section>
      <div className="relative isolate overflow-hidden bg-ink">
        <Image
          src={heroImage}
          placeholder="blur"
          alt="Modern two-storey house with a pool at sunset"
          fill
          preload
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/50 to-black/10" />
        <div className="container-page flex min-h-[30rem] flex-col justify-center pb-28 pt-16 sm:min-h-[36rem]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e7c58c]">Buy and rent property</p>
          <h1 className="mt-4 max-w-2xl font-heading text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-6xl">
            Find a place that feels like home.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/85 sm:text-lg">
            Browse homes, land and commercial spaces, then message the person who listed them.
          </p>
        </div>
      </div>
      <div className="container-page relative -mt-16">
        <HeroSearch />
      </div>
    </section>
  );
}
