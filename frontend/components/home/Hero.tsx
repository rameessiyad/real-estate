"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { Search, MapPin, Home as HomeIcon, TrendingUp } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/Button";

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // Main image parallax
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const imageRotateX = useTransform(scrollYProgress, [0, 1], [0, 10]);
  const imageRotateY = useTransform(scrollYProgress, [0, 1], [0, -8]);

  // Hero content moves slightly upward
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section
      ref={heroRef}
      className="relative min-h-[850px] overflow-hidden bg-bg px-6 pt-10 pb-20 lg:px-12 lg:pt-16"
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute left-[-200px] top-[-150px] h-[500px] w-[500px] rounded-full bg-primary/10 blur-3xl" />

      <div className="pointer-events-none absolute right-[-150px] top-[100px] h-[450px] w-[450px] rounded-full bg-accent/10 blur-3xl" />

      <div className="pointer-events-none absolute bottom-[-200px] left-1/3 h-[400px] w-[400px] rounded-full bg-primary/5 blur-3xl" />

      <motion.div
        style={{
          y: contentY,
          opacity: contentOpacity,
        }}
        className="relative mx-auto max-w-7xl"
      >
        {/* Hero grid */}
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* LEFT CONTENT */}
          <div className="relative z-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-light px-4 py-2 text-sm font-semibold text-primary"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              Over 12,000 verified listings
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="mt-7 max-w-2xl font-heading text-5xl font-extrabold leading-[1.05] tracking-tight text-text sm:text-6xl lg:text-7xl"
            >
              Find a place
              <br />
              you&apos;ll{" "}
              <span className="bg-[linear-gradient(90deg,var(--color-primary),var(--color-accent))] bg-clip-text text-transparent">
                love to call home.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-7 max-w-xl text-lg leading-8 text-text-muted sm:text-xl"
            >
              Browse beautiful properties, compare prices, and connect directly
              with owners — without middlemen or hidden fees.
            </motion.p>

            {/* Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mt-9 flex flex-col gap-3 sm:flex-row"
            >
              <Link href="/listings?type=buy">
                <Button
                  variant="gradient"
                  size="lg"
                  className="w-full shadow-lg shadow-primary/20 sm:w-auto"
                >
                  <Search className="mr-2 h-5 w-5" />
                  Browse Listings
                </Button>
              </Link>

              <Link href="/sell">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  List Your Property
                </Button>
              </Link>
            </motion.div>

            {/* Trust indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="mt-10 flex items-center gap-4"
            >
              <div className="flex -space-x-3">
                {["A", "R", "M", "S"].map((letter, index) => (
                  <div
                    key={index}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-bg bg-surface text-xs font-bold text-primary shadow-sm"
                  >
                    {letter}
                  </div>
                ))}
              </div>

              <div>
                <div className="flex items-center gap-1 text-sm">
                  <span className="font-bold text-text">30,000+</span>
                  <span className="text-text-muted">happy customers</span>
                </div>

                <div className="mt-1 text-xs text-text-muted">
                  Trusted by homeowners across India
                </div>
              </div>
            </motion.div>
          </div>

          {/* RIGHT 3D IMAGE */}
          <div className="relative mx-auto w-full max-w-2xl">
            {/* Large glow behind image */}
            <div className="absolute inset-10 rounded-[40px] bg-primary/20 blur-3xl" />

            {/* Decorative circle */}
            <motion.div
              animate={{
                rotate: 360,
              }}
              transition={{
                duration: 30,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-primary/20"
            />

            {/* 3D image wrapper */}
            <motion.div
              style={{
                y: imageY,
                scale: imageScale,
                rotateX: imageRotateX,
                rotateY: imageRotateY,
                transformPerspective: 1200,
              }}
              initial={{
                opacity: 0,
                scale: 0.9,
                rotateY: -12,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                rotateY: 0,
              }}
              transition={{
                duration: 1,
                ease: "easeOut",
              }}
              className="relative z-10 overflow-hidden rounded-[32px] border border-white/40 bg-surface shadow-2xl"
            >
              <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[4/4.5]">
                <Image
                  src="/images/hero-property.png"
                  alt="Modern luxury property"
                  fill
                  priority
                  className="object-cover"
                />

                {/* Image gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

                {/* Floating image badge */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute bottom-5 left-5 rounded-2xl border border-white/30 bg-white/90 px-4 py-3 shadow-xl backdrop-blur-md"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-primary/10 p-2">
                      <HomeIcon className="h-5 w-5 text-primary" />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-text">
                        Modern Villa
                      </p>
                      <p className="text-xs text-text-muted">Kochi, Kerala</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>

            {/* PRICE CARD */}
            <motion.div
              animate={{
                y: [0, -14, 0],
                rotate: [0, 1, 0],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute -right-4 top-14 z-30 rounded-2xl border border-border bg-surface/95 px-5 py-4 shadow-2xl backdrop-blur-md sm:-right-10"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-success/10 p-2.5">
                  <TrendingUp className="h-5 w-5 text-success" />
                </div>

                <div>
                  <p className="text-sm font-bold text-text">₹45L avg. price</p>
                  <p className="text-xs text-success">+12% this year</p>
                </div>
              </div>
            </motion.div>

            {/* CITY CARD */}
            <motion.div
              animate={{
                y: [0, 12, 0],
                rotate: [0, -1, 0],
              }}
              transition={{
                duration: 5.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5,
              }}
              className="absolute -left-5 bottom-20 z-30 rounded-2xl border border-border bg-surface/95 px-5 py-4 shadow-2xl backdrop-blur-md sm:-left-10"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-accent/10 p-2.5">
                  <MapPin className="h-5 w-5 text-accent" />
                </div>

                <div>
                  <p className="text-sm font-bold text-text">200+ cities</p>
                  <p className="text-xs text-text-muted">Pan-India coverage</p>
                </div>
              </div>
            </motion.div>

            {/* Small 3D floating circle */}
            <motion.div
              animate={{
                y: [0, -20, 0],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute -bottom-10 right-16 z-20 hidden h-20 w-20 rounded-3xl bg-[linear-gradient(135deg,var(--color-primary),var(--color-accent))] shadow-xl lg:block"
            />
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-20 flex justify-center"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
            }}
            className="flex flex-col items-center gap-2 text-xs text-text-muted"
          >
            <span>Scroll to explore</span>

            <div className="h-10 w-6 rounded-full border-2 border-border p-1">
              <div className="mx-auto h-2 w-1.5 rounded-full bg-primary" />
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
