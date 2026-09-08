"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { AnimatePresence, motion } from "framer-motion";

import { ArrowRight, Check, ChevronLeft, Home, Sparkles } from "lucide-react";

import {
  LISTING_TYPE_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
} from "@/lib/constants/listings";

export function CreateListingWizard() {
  const router = useRouter();

  const [step, setStep] = useState<1 | 2>(1);
  const [listingType, setListingType] = useState<string | null>(null);
  const [hoveredOption, setHoveredOption] = useState<string | null>(null);

  const progress = step === 1 ? 50 : 100;

  const handleListingType = (value: string) => {
    setListingType(value);
    setStep(2);
  };

  const handlePropertyType = (value: string) => {
    if (!listingType) return;

    router.push(
      `/listings/create/details?listingType=${listingType}&propertyType=${value}`,
    );
  };

  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-[32px] border border-border bg-surface/90 shadow-2xl shadow-black/5 backdrop-blur-xl">
        {/* Top glow */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-primary/5 to-transparent" />

        <div className="relative px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
          {/* Header */}
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--color-primary),var(--color-accent))] text-white shadow-lg shadow-primary/20"
              >
                <Home className="h-5 w-5" />
              </motion.div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                    Create listing
                  </span>

                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                </div>

                <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
                  Tell us about your property
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-text-muted sm:text-base">
                  A few quick choices now will help us create the right listing
                  for your property.
                </p>
              </div>
            </div>

            {/* Step counter */}
            <div className="shrink-0">
              <div className="rounded-2xl border border-border bg-bg px-4 py-3">
                <p className="text-xs font-medium text-text-muted">Step</p>

                <p className="mt-0.5 font-heading text-lg font-bold text-text">
                  {step}{" "}
                  <span className="font-normal text-text-muted">/ 2</span>
                </p>
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="mt-8">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-text">
                {step === 1 ? "Listing type" : "Property category"}
              </span>

              <span className="font-medium text-text-muted">
                {progress}% complete
              </span>
            </div>

            <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: `${progress}%` }}
                transition={{
                  duration: 0.6,
                  ease: "easeOut",
                }}
                className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-primary),var(--color-accent))]"
              />
            </div>

            <div className="mt-3 flex items-center gap-4 text-xs text-text-muted sm:gap-6">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                  {step > 1 ? <Check className="h-3 w-3" /> : "1"}
                </span>

                <span>What are you posting?</span>
              </div>

              <div className="h-px flex-1 bg-border" />

              <div className="flex items-center gap-2">
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                    step === 2
                      ? "bg-primary text-white"
                      : "bg-surface-muted text-text-muted"
                  }`}
                >
                  2
                </span>

                <span className="hidden sm:inline">Choose category</span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="mt-10">
            <AnimatePresence mode="wait" initial={false}>
              {step === 1 ? (
                <motion.div
                  key="listing-type"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{
                    duration: 0.35,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <div className="mb-6">
                    <h2 className="font-heading text-xl font-bold text-text">
                      What are you posting?
                    </h2>

                    <p className="mt-1 text-sm text-text-muted">
                      Choose how you want to list your property.
                    </p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    {LISTING_TYPE_OPTIONS.map(
                      ({ value, label, description, icon: Icon }) => {
                        const isSelected = listingType === value;
                        const isHovered = hoveredOption === value;

                        return (
                          <motion.button
                            key={value}
                            type="button"
                            onClick={() => handleListingType(value)}
                            onMouseEnter={() => setHoveredOption(value)}
                            onMouseLeave={() => setHoveredOption(null)}
                            whileHover={{ y: -6 }}
                            whileTap={{ scale: 0.985 }}
                            className={`group relative overflow-hidden rounded-3xl border p-6 text-left transition-all duration-300 ${
                              isSelected
                                ? "border-primary bg-primary/5 shadow-xl shadow-primary/10"
                                : "border-border bg-bg hover:border-primary/40 hover:shadow-xl"
                            }`}
                          >
                            {/* Glow */}
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{
                                opacity: isHovered ? 1 : 0,
                              }}
                              className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/10 blur-3xl"
                            />

                            {/* Selected icon */}
                            <div
                              className={`absolute right-5 top-5 flex h-7 w-7 items-center justify-center rounded-full border transition-all ${
                                isSelected
                                  ? "border-primary bg-primary text-white"
                                  : "border-border bg-surface text-transparent"
                              }`}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </div>

                            {/* Main icon */}
                            <div
                              className={`relative flex h-14 w-14 items-center justify-center rounded-2xl transition-all duration-300 ${
                                isSelected
                                  ? "bg-primary text-white shadow-lg shadow-primary/20"
                                  : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white"
                              }`}
                            >
                              <Icon className="h-6 w-6" />
                            </div>

                            <div className="relative mt-5">
                              <h3 className="font-heading text-xl font-bold text-text">
                                {label}
                              </h3>

                              <p className="mt-2 max-w-sm text-sm leading-6 text-text-muted">
                                {description}
                              </p>
                            </div>

                            <div className="relative mt-6 flex items-center gap-2 text-sm font-semibold text-primary">
                              Continue
                              <ArrowRight
                                className={`h-4 w-4 transition-transform duration-300 ${
                                  isHovered ? "translate-x-1" : ""
                                }`}
                              />
                            </div>
                          </motion.button>
                        );
                      },
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="property-type"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{
                    duration: 0.35,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {/* Back button */}
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="mb-6 inline-flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm font-medium text-text-muted transition-colors hover:bg-bg hover:text-text"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Back to listing type
                  </button>

                  <div className="mb-6">
                    <h2 className="font-heading text-xl font-bold text-text">
                      Choose a property category
                    </h2>

                    <p className="mt-1 text-sm text-text-muted">
                      Pick the option that best describes your property.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {PROPERTY_TYPE_OPTIONS.map(
                      ({ value, label, icon: Icon }) => {
                        const isHovered = hoveredOption === value;

                        return (
                          <motion.button
                            key={value}
                            type="button"
                            onClick={() => handlePropertyType(value)}
                            onMouseEnter={() => setHoveredOption(value)}
                            onMouseLeave={() => setHoveredOption(null)}
                            whileHover={{
                              y: -5,
                              scale: 1.01,
                            }}
                            whileTap={{ scale: 0.98 }}
                            className="group relative overflow-hidden rounded-2xl border border-border bg-bg p-5 text-center transition-all duration-300 hover:border-primary/40 hover:shadow-xl"
                          >
                            {/* Hover glow */}
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{
                                opacity: isHovered ? 1 : 0,
                              }}
                              className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-24 w-24 rounded-full bg-primary/10 blur-2xl"
                            />

                            {/* Icon */}
                            <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-white">
                              <Icon className="h-6 w-6" />
                            </div>

                            <p className="relative mt-4 text-sm font-bold text-text sm:text-base">
                              {label}
                            </p>

                            <div className="relative mt-3 flex items-center justify-center text-xs font-medium text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                              Select
                              <ArrowRight className="ml-1 h-3.5 w-3.5" />
                            </div>
                          </motion.button>
                        );
                      },
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom info */}
        <div className="border-t border-border bg-bg/50 px-5 py-4 sm:px-8">
          <div className="flex flex-col gap-2 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
            <span>Your listing details will be saved as you continue.</span>

            <span className="flex items-center gap-1.5 font-medium text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Secure &amp; private
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
