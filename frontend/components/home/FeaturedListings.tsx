"use client";

import { motion } from "framer-motion";
import { Bed, Bath, Square, MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";

const placeholderListings = [
  {
    title: "Modern 3BHK Villa",
    city: "Kochi, Kerala",
    price: "₹85,00,000",
    beds: 3,
    baths: 3,
    area: "2100 sqft",
  },
  {
    title: "Sea-view Apartment",
    city: "Kozhikode, Kerala",
    price: "₹52,00,000",
    beds: 2,
    baths: 2,
    area: "1350 sqft",
  },
  {
    title: "Independent House",
    city: "Thrissur, Kerala",
    price: "₹1,10,00,000",
    beds: 4,
    baths: 4,
    area: "2800 sqft",
  },
];

export function FeaturedListings() {
  return (
    <section className="px-6 py-20 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-heading text-3xl font-bold text-text">
              Featured Properties
            </h2>
            <p className="mt-2 text-text-muted">
              Hand-picked listings updated daily
            </p>
          </div>
          <Button variant="outline">View All Listings</Button>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {placeholderListings.map((listing, i) => (
            <motion.div
              key={listing.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -6 }}
              className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-shadow hover:shadow-xl"
            >
              <div className="flex h-48 items-center justify-center bg-[linear-gradient(135deg,var(--color-primary-light),var(--color-surface-muted))]">
                <MapPin className="h-10 w-10 text-primary/40" />
              </div>
              <div className="p-5">
                <p className="font-heading text-lg font-bold text-text">
                  {listing.title}
                </p>
                <p className="mt-1 flex items-center gap-1 text-sm text-text-muted">
                  <MapPin className="h-3.5 w-3.5" /> {listing.city}
                </p>
                <p className="mt-3 text-xl font-bold text-primary">
                  {listing.price}
                </p>

                <div className="mt-4 flex items-center gap-4 border-t border-border pt-4 text-sm text-text-muted">
                  <span className="flex items-center gap-1">
                    <Bed className="h-4 w-4" /> {listing.beds}
                  </span>
                  <span className="flex items-center gap-1">
                    <Bath className="h-4 w-4" /> {listing.baths}
                  </span>
                  <span className="flex items-center gap-1">
                    <Square className="h-4 w-4" /> {listing.area}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
