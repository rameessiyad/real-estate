"use client";

import { motion } from "framer-motion";
import { Search, MapPin, Home as HomeIcon, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-bg px-6 pt-20 pb-28 lg:px-12">
      {/* background glow */}
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-primary/10 blur-3xl animate-float" />
      <div className="pointer-events-none absolute -right-24 top-40 h-80 w-80 rounded-full bg-accent/10 blur-3xl animate-float-delayed" />

      <div className="relative mx-auto flex max-w-6xl flex-col items-center text-center">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-full bg-primary-light px-4 py-1.5 text-sm font-medium text-primary"
        >
          Over 12,000 verified listings
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-6 max-w-3xl font-heading text-4xl font-extrabold leading-tight text-text sm:text-5xl lg:text-6xl"
        >
          Find a place you&apos;ll{" "}
          <span className="bg-[linear-gradient(90deg,var(--color-primary),var(--color-accent))] bg-clip-text text-transparent">
            love to call home
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-5 max-w-xl text-lg text-text-muted"
        >
          Browse, compare, and connect with owners directly — no middlemen, no
          hidden fees.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 flex flex-col gap-3 sm:flex-row"
        >
          <Button variant="gradient" size="lg">
            <Search className="mr-2 h-5 w-5" />
            Browse Listings
          </Button>
          <Button variant="outline" size="lg">
            List Your Property
          </Button>
        </motion.div>

        {/* floating stat cards */}
        <div className="relative mt-20 hidden w-full max-w-4xl lg:block">
          <motion.div
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-4 top-0 flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-lg"
          >
            <div className="rounded-lg bg-primary/10 p-2">
              <HomeIcon className="h-5 w-5 text-primary" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-text">3BHK Villa</p>
              <p className="text-xs text-text-muted">Kochi, Kerala</p>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.5,
            }}
            className="absolute right-0 top-10 flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-lg"
          >
            <div className="rounded-lg bg-success/10 p-2">
              <TrendingUp className="h-5 w-5 text-success" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-text">₹45L avg. price</p>
              <p className="text-xs text-text-muted">+12% this year</p>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1,
            }}
            className="absolute left-1/3 top-32 flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-lg"
          >
            <div className="rounded-lg bg-accent/10 p-2">
              <MapPin className="h-5 w-5 text-accent" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-text">200+ cities</p>
              <p className="text-xs text-text-muted">Pan-India coverage</p>
            </div>
          </motion.div>

          <div className="h-72" />
        </div>
      </div>
    </section>
  );
}
