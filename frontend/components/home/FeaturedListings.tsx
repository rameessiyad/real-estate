"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Bed, Bath, Square, MapPin, ArrowUpRight, Heart } from "lucide-react";
import { Button } from "@/components/ui/Button";

const placeholderListings = [
  {
    title: "Modern 3BHK Villa",
    city: "Kochi, Kerala",
    price: "₹85,00,000",
    beds: 3,
    baths: 3,
    area: "2100 sqft",
    image: "/images/property-1.jpg",
  },
  {
    title: "Sea-view Apartment",
    city: "Kozhikode, Kerala",
    price: "₹52,00,000",
    beds: 2,
    baths: 2,
    area: "1350 sqft",
    image: "/images/property-2.jpg",
  },
  {
    title: "Independent House",
    city: "Thrissur, Kerala",
    price: "₹1,10,00,000",
    beds: 4,
    baths: 4,
    area: "2800 sqft",
    image: "/images/property-3.jpg",
  },
];

export function FeaturedListings() {
  return (
    <section className="relative overflow-hidden px-6 py-24 lg:px-12">
      {/* Background decoration */}
      <div className="pointer-events-none absolute right-0 top-20 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end"
        >
          <div>
            <span className="inline-flex rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
              Featured Properties
            </span>

            <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
              Find your next home
            </h2>

            <p className="mt-2 text-text-muted">
              Hand-picked properties updated daily
            </p>
          </div>

          <Link href="/listings">
            <Button variant="outline">
              View All Listings
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </motion.div>

        {/* Cards */}
        <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {placeholderListings.map((listing, index) => (
            <motion.article
              key={listing.title}
              initial={{
                opacity: 0,
                y: 50,
              }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{
                once: true,
                margin: "-80px",
              }}
              transition={{
                duration: 0.6,
                delay: index * 0.12,
              }}
              whileHover={{
                y: -10,
              }}
              className="group overflow-hidden rounded-3xl border border-border bg-surface shadow-sm transition-shadow duration-300 hover:shadow-2xl"
            >
              {/* Image */}
              <div className="relative h-64 overflow-hidden">
                <Image
                  src={listing.image}
                  alt={listing.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />

                {/* Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                {/* Featured badge */}
                <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-text shadow-md backdrop-blur-sm">
                  Featured
                </div>

                {/* Favorite */}
                <button
                  type="button"
                  aria-label={`Save ${listing.title}`}
                  className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-text shadow-md backdrop-blur-sm transition-all hover:scale-110 hover:text-red-500"
                >
                  <Heart className="h-4 w-4" />
                </button>

                {/* Location */}
                <div className="absolute bottom-4 left-4 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-text backdrop-blur-sm">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {listing.city}
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="font-heading text-xl font-bold text-text">
                  {listing.title}
                </h3>

                <p className="mt-3 text-2xl font-extrabold text-primary">
                  {listing.price}
                </p>

                {/* Details */}
                <div className="mt-5 flex items-center gap-4 border-t border-border pt-5 text-sm text-text-muted">
                  <span className="flex items-center gap-1.5">
                    <Bed className="h-4 w-4" />
                    {listing.beds} Beds
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Bath className="h-4 w-4" />
                    {listing.baths} Baths
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Square className="h-4 w-4" />
                    {listing.area}
                  </span>
                </div>

                {/* Bottom action */}
                <div className="mt-6">
                  <Link href="/listings">
                    <button
                      type="button"
                      className="flex w-full items-center justify-center rounded-xl border border-border py-3 text-sm font-semibold text-text transition-all hover:border-primary hover:bg-primary hover:text-white"
                    >
                      View Property
                      <ArrowUpRight className="ml-2 h-4 w-4" />
                    </button>
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
