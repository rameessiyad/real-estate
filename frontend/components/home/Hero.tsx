"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import {
  Search,
  MapPin,
  TrendingUp,
  Home as HomeIcon,
  ArrowDown,
  Sparkles,
} from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/Button";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  /* -----------------------------
     IMAGE CAMERA MOVEMENT
  ----------------------------- */

  const rawScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.28]);

  const rawY = useTransform(scrollYProgress, [0, 1], [0, 180]);

  const rawRotateX = useTransform(scrollYProgress, [0, 1], [0, 8]);

  const rawRotateY = useTransform(scrollYProgress, [0, 1], [0, -5]);

  const imageScale = useSpring(rawScale, {
    stiffness: 50,
    damping: 20,
  });

  const imageY = useSpring(rawY, {
    stiffness: 50,
    damping: 20,
  });

  const rotateX = useSpring(rawRotateX, {
    stiffness: 50,
    damping: 20,
  });

  const rotateY = useSpring(rawRotateY, {
    stiffness: 50,
    damping: 20,
  });

  /* -----------------------------
     OVERLAY MOVEMENT
  ----------------------------- */

  const contentY = useTransform(scrollYProgress, [0, 1], [0, -140]);

  const contentOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);

  /* -----------------------------
     FLOATING CARDS
  ----------------------------- */

  const leftCardY = useTransform(scrollYProgress, [0, 1], [0, -160]);

  const rightCardY = useTransform(scrollYProgress, [0, 1], [0, -230]);

  const bottomCardY = useTransform(scrollYProgress, [0, 1], [0, -120]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen overflow-hidden bg-black"
    >
      {/* =====================================================
          FULL SCREEN IMAGE
      ====================================================== */}

      <motion.div
        style={{
          scale: imageScale,
          y: imageY,
          rotateX,
          rotateY,
          transformPerspective: 1600,
        }}
        initial={{
          scale: 1.15,
          opacity: 0,
        }}
        animate={{
          scale: 1.05,
          opacity: 1,
        }}
        transition={{
          duration: 1.5,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="absolute inset-0"
      >
        <Image
          src="/images/hero-property.png"
          alt="Luxury modern home"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
      </motion.div>

      {/* =====================================================
          DARK GRADIENT
      ====================================================== */}

      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/10" />

      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />

      {/* =====================================================
          SOFT COLOR OVERLAY
      ====================================================== */}

      <motion.div
        animate={{
          opacity: [0.15, 0.25, 0.15],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-0 bg-gradient-to-br from-primary/30 via-transparent to-accent/20 mix-blend-overlay"
      />

      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}

      <motion.div
        style={{
          y: contentY,
          opacity: contentOpacity,
        }}
        className="relative z-20 flex min-h-screen items-center px-6 py-24 lg:px-16"
      >
        <div className="mx-auto w-full max-w-7xl">
          <div className="max-w-3xl">
            {/* Badge */}

            <motion.div
              initial={{
                opacity: 0,
                y: 25,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.7,
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-xl"
            >
              <Sparkles className="h-4 w-4 text-yellow-300" />

              <span>12,000+ verified listings</span>
            </motion.div>

            {/* Heading */}

            <motion.h1
              initial={{
                opacity: 0,
                y: 35,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.9,
                delay: 0.1,
              }}
              className="mt-7 max-w-4xl font-heading text-5xl font-extrabold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-8xl"
            >
              Find a place
              <br />
              you&apos;ll{" "}
              <span className="bg-[linear-gradient(90deg,#ffffff,#c4b5fd,#67e8f9)] bg-clip-text text-transparent">
                love to call home.
              </span>
            </motion.h1>

            {/* Description */}

            <motion.p
              initial={{
                opacity: 0,
                y: 25,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.8,
                delay: 0.25,
              }}
              className="mt-7 max-w-2xl text-lg leading-8 text-white/75 sm:text-xl"
            >
              Browse beautiful properties, compare prices, and connect directly
              with owners — no middlemen and no hidden fees.
            </motion.p>

            {/* Buttons */}

            <motion.div
              initial={{
                opacity: 0,
                y: 25,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.8,
                delay: 0.4,
              }}
              className="mt-9 flex flex-col gap-3 sm:flex-row"
            >
              <Link href="/listings?type=buy">
                <Button
                  variant="gradient"
                  size="lg"
                  className="w-full shadow-2xl shadow-primary/30 sm:w-auto"
                >
                  <Search className="mr-2 h-5 w-5" />
                  Browse Listings
                </Button>
              </Link>

              <Link href="/sell">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full border-white/30 bg-white/10 text-white backdrop-blur-md hover:bg-white hover:text-black sm:w-auto"
                >
                  List Your Property
                </Button>
              </Link>
            </motion.div>

            {/* Trust */}

            <motion.div
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              transition={{
                delay: 0.7,
                duration: 0.8,
              }}
              className="mt-9 flex items-center gap-4"
            >
              <div className="flex -space-x-3">
                {["A", "R", "M", "S"].map((letter) => (
                  <div
                    key={letter}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white/40 bg-white/20 text-xs font-bold text-white backdrop-blur-md"
                  >
                    {letter}
                  </div>
                ))}
              </div>

              <div>
                <p className="text-sm font-semibold text-white">
                  Trusted by 30,000+ customers
                </p>

                <p className="mt-1 text-xs text-white/60">
                  Home seekers across India
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* =====================================================
          PRICE CARD - RIGHT
      ====================================================== */}

      <motion.div
        style={{
          y: rightCardY,
        }}
        animate={{
          rotate: [0, -1.5, 0, 1.5, 0],
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute right-[5%] top-[24%] z-30 hidden rounded-2xl border border-white/20 bg-white/15 px-5 py-4 shadow-2xl backdrop-blur-xl lg:block"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-400/15 p-3">
            <TrendingUp className="h-5 w-5 text-emerald-300" />
          </div>

          <div>
            <p className="text-sm font-bold text-white">₹45L avg. price</p>

            <p className="mt-1 text-xs font-semibold text-emerald-300">
              +12% this year
            </p>
          </div>
        </div>
      </motion.div>

      {/* =====================================================
          CITY CARD - BOTTOM RIGHT
      ====================================================== */}

      <motion.div
        style={{
          y: bottomCardY,
        }}
        animate={{
          y: [0, -10, 0],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-[15%] right-[12%] z-30 hidden rounded-2xl border border-white/20 bg-white/15 px-5 py-4 shadow-2xl backdrop-blur-xl lg:block"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-pink-400/15 p-3">
            <MapPin className="h-5 w-5 text-pink-300" />
          </div>

          <div>
            <p className="text-sm font-bold text-white">200+ cities</p>

            <p className="mt-1 text-xs text-white/65">Pan-India coverage</p>
          </div>
        </div>
      </motion.div>

      {/* =====================================================
          DECORATIVE LIGHT
      ====================================================== */}

      <motion.div
        animate={{
          x: [0, 50, 0],
          y: [0, -30, 0],
          opacity: [0.3, 0.7, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute right-[30%] top-[15%] z-10 h-32 w-32 rounded-full bg-white/20 blur-3xl"
      />

      {/* =====================================================
          SCROLL INDICATOR
      ====================================================== */}

      <motion.div
        initial={{
          opacity: 0,
        }}
        animate={{
          opacity: 1,
        }}
        transition={{
          delay: 1.5,
        }}
        className="absolute bottom-7 left-1/2 z-30 -translate-x-1/2"
      >
        <motion.div
          animate={{
            y: [0, 8, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
          }}
          className="flex flex-col items-center gap-2 text-white/70"
        >
          <span className="text-xs font-medium">Scroll to explore</span>

          <div className="flex h-10 w-6 justify-center rounded-full border border-white/40 p-1 backdrop-blur-md">
            <motion.div
              animate={{
                y: [0, 15, 0],
              }}
              transition={{
                duration: 1.4,
                repeat: Infinity,
              }}
              className="h-2 w-1.5 rounded-full bg-white"
            />
          </div>

          <ArrowDown className="h-3.5 w-3.5" />
        </motion.div>
      </motion.div>
    </section>
  );
}
