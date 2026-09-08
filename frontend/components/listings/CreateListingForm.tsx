"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { AxiosError } from "axios";

import { motion } from "framer-motion";

import {
  X,
  Plus,
  Home,
  MapPin,
  BedDouble,
  Bath,
  Ruler,
  Tag,
  FileText,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import { useCreateListing } from "@/hooks/useListings";

import {
  PROPERTY_TYPE_OPTIONS,
  LISTING_TYPE_OPTIONS,
} from "@/lib/constants/listings";

import { Input } from "@/components/ui/Input";

import { Button } from "@/components/ui/Button";

import {
  createListingSchema,
  type CreateListingFormInput,
  type CreateListingValues,
} from "@/lib/validation/listing";

interface CreateListingFormProps {
  listingType: string;
  propertyType: string;
}

export function CreateListingForm({
  listingType,
  propertyType,
}: CreateListingFormProps) {
  const router = useRouter();

  const createListing = useCreateListing();

  const [featureInput, setFeatureInput] = useState("");

  const propertyMeta = PROPERTY_TYPE_OPTIONS.find(
    (p) => p.value === propertyType,
  );

  const listingMeta = LISTING_TYPE_OPTIONS.find((l) => l.value === listingType);

  const isLand = propertyType === "LAND";

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateListingFormInput, unknown, CreateListingValues>({
    resolver: zodResolver(createListingSchema),

    defaultValues: {
      listingType: listingType as CreateListingFormInput["listingType"],

      propertyType: propertyType as CreateListingFormInput["propertyType"],

      bedrooms: 0,
      bathrooms: 0,
      features: [],
    },
  });

  const features = watch("features") ?? [];

  const addFeature = () => {
    const value = featureInput.trim();

    if (!value || features.includes(value)) return;

    setValue("features", [...features, value], {
      shouldDirty: true,
    });

    setFeatureInput("");
  };

  const removeFeature = (value: string) => {
    setValue(
      "features",
      features.filter((feature) => feature !== value),
      {
        shouldDirty: true,
      },
    );
  };

  const onSubmit = (values: CreateListingValues) => {
    createListing.mutate(values, {
      onSuccess: (listing) => {
        router.push(`/listings/${listing.id}/images`);
      },
    });
  };

  const serverError =
    createListing.error instanceof AxiosError
      ? (createListing.error.response?.data?.message ??
        "Couldn't create the listing. Please try again.")
      : createListing.isError
        ? "Something went wrong. Please try again."
        : null;

  return (
    <div className="relative">
      {/* Background glow */}
      <div className="pointer-events-none absolute -left-40 top-10 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />

      <div className="pointer-events-none absolute -right-40 bottom-20 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />

      <motion.form
        onSubmit={handleSubmit(onSubmit)}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.55,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative"
      >
        {/* =========================================================
            HEADER
        ========================================================== */}

        <div className="overflow-hidden rounded-[32px] border border-border bg-surface shadow-xl shadow-black/5">
          <div className="relative overflow-hidden px-6 py-7 sm:px-8 lg:px-10">
            {/* Decorative gradient */}
            <div className="pointer-events-none absolute right-0 top-0 h-40 w-72 rounded-full bg-primary/5 blur-3xl" />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--color-primary),var(--color-accent))] text-white shadow-lg shadow-primary/20">
                  <Home className="h-5 w-5" />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                      Property details
                    </span>

                    <Sparkles className="h-3.5 w-3.5 text-accent" />
                  </div>

                  <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
                    Tell us about your property
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-text-muted sm:text-base">
                    Add the key information buyers and renters need before
                    adding your property photos.
                  </p>
                </div>
              </div>

              {/* Listing type summary */}
              <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-border bg-bg px-4 py-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10">
                  <Tag className="h-4 w-4 text-primary" />
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-wide text-text-muted">
                    Listing
                  </p>

                  <p className="text-sm font-bold text-text">
                    {listingMeta?.label}
                  </p>
                </div>
              </div>
            </div>

            {/* Progress */}
            <div className="mt-7">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-text">
                  Property information
                </span>

                <span className="font-medium text-text-muted">Step 2 of 3</span>
              </div>

              <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "66%" }}
                  transition={{
                    duration: 0.8,
                    ease: "easeOut",
                  }}
                  className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-primary),var(--color-accent))]"
                />
              </div>

              <div className="mt-3 flex items-center gap-3 text-xs text-text-muted">
                <div className="flex items-center gap-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                    <CheckCircle2 className="h-3 w-3" />
                  </span>
                  Type
                </div>

                <div className="h-px flex-1 bg-primary/30" />

                <div className="flex items-center gap-1.5 font-semibold text-primary">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                    2
                  </span>
                  Details
                </div>

                <div className="h-px flex-1 bg-border" />

                <div className="flex items-center gap-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-surface-muted text-[10px] font-bold">
                    3
                  </span>
                  Photos
                </div>
              </div>
            </div>
          </div>

          {/* =======================================================
              ERROR
          ======================================================== */}

          {serverError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mx-6 mb-6 rounded-2xl border border-danger/10 bg-danger/10 px-4 py-3 sm:mx-8 lg:mx-10"
            >
              <p className="text-sm font-medium text-danger">{serverError}</p>
            </motion.div>
          )}
        </div>

        {/* =========================================================
            BASIC INFORMATION
        ========================================================== */}

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.5 }}
          className="mt-6 rounded-[28px] border border-border bg-surface p-6 shadow-sm sm:p-8"
        >
          <SectionHeading
            icon={<FileText className="h-5 w-5" />}
            title="Basic information"
            description="Give your property a clear title and description."
          />

          <div className="mt-7 space-y-6">
            <Input
              label="Property title"
              placeholder="Spacious 3BHK apartment in Kochi"
              error={errors.title?.message}
              {...register("title")}
            />

            <div>
              <label
                htmlFor="description"
                className="mb-1.5 block text-sm font-medium text-text"
              >
                Description
              </label>

              <textarea
                id="description"
                rows={6}
                placeholder="Describe the property, its condition, nearby landmarks, parking, surroundings..."
                className="w-full resize-none rounded-xl border-2 border-border bg-surface px-4 py-3 text-[15px] text-text outline-none transition-all duration-200 placeholder:text-text-muted/60 hover:border-text-muted focus:border-primary focus:shadow-[0_0_0_4px_rgba(59,130,246,0.12)]"
                {...register("description")}
              />

              {errors.description?.message && (
                <p className="mt-1.5 text-xs text-danger">
                  {errors.description.message}
                </p>
              )}
            </div>
          </div>
        </motion.section>

        {/* =========================================================
            PROPERTY DETAILS
        ========================================================== */}

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.5 }}
          className="mt-6 rounded-[28px] border border-border bg-surface p-6 shadow-sm sm:p-8"
        >
          <SectionHeading
            icon={<Home className="h-5 w-5" />}
            title="Property details"
            description="Add pricing and dimensions for your listing."
          />

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <div className="relative">
              <Input
                label={
                  listingType === "RENT" ? "Rent per month" : "Property price"
                }
                type="number"
                placeholder="2500000"
                error={errors.price?.message}
                {...register("price")}
              />
            </div>

            <Input
              label="Area (sq. ft.)"
              type="number"
              placeholder="1200"
              error={errors.area?.message}
              {...register("area")}
            />

            {!isLand && (
              <>
                <Input
                  label="Bedrooms"
                  type="number"
                  error={errors.bedrooms?.message}
                  {...register("bedrooms")}
                />

                <Input
                  label="Bathrooms"
                  type="number"
                  error={errors.bathrooms?.message}
                  {...register("bathrooms")}
                />
              </>
            )}
          </div>

          {/* Quick stats */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <InfoCard
              icon={<Tag className="h-4 w-4" />}
              label="Listing"
              value={listingMeta?.label ?? listingType}
            />

            <InfoCard
              icon={<Home className="h-4 w-4" />}
              label="Property"
              value={propertyMeta?.label ?? propertyType}
            />

            <InfoCard
              icon={<Ruler className="h-4 w-4" />}
              label="Area"
              value="Add above"
              className="col-span-2 sm:col-span-1"
            />
          </div>
        </motion.section>

        {/* =========================================================
            LOCATION
        ========================================================== */}

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24, duration: 0.5 }}
          className="mt-6 rounded-[28px] border border-border bg-surface p-6 shadow-sm sm:p-8"
        >
          <SectionHeading
            icon={<MapPin className="h-5 w-5" />}
            title="Location"
            description="Tell people where your property is located."
          />

          <div className="mt-7 space-y-5">
            <Input
              label="Address"
              placeholder="Street, landmark"
              error={errors.address?.message}
              {...register("address")}
            />

            <div className="grid gap-5 sm:grid-cols-3">
              <Input
                label="City"
                placeholder="Kochi"
                error={errors.city?.message}
                {...register("city")}
              />

              <Input
                label="State"
                placeholder="Kerala"
                error={errors.state?.message}
                {...register("state")}
              />

              <Input
                label="Country"
                placeholder="India"
                error={errors.country?.message}
                {...register("country")}
              />
            </div>
          </div>
        </motion.section>

        {/* =========================================================
            FEATURES
        ========================================================== */}

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mt-6 rounded-[28px] border border-border bg-surface p-6 shadow-sm sm:p-8"
        >
          <SectionHeading
            icon={<Sparkles className="h-5 w-5" />}
            title="Features & amenities"
            description="Highlight the things that make this property special."
          />

          <div className="mt-7">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addFeature();
                  }
                }}
                placeholder="e.g. Parking, Swimming pool, Garden"
                className="h-12 flex-1 rounded-xl border-2 border-border bg-surface px-4 text-sm text-text outline-none transition-all placeholder:text-text-muted/60 hover:border-text-muted focus:border-primary focus:shadow-[0_0_0_4px_rgba(59,130,246,0.12)]"
              />

              <Button
                type="button"
                variant="secondary"
                onClick={addFeature}
                className="h-12 gap-2 px-5"
              >
                <Plus className="h-4 w-4" />
                Add feature
              </Button>
            </div>

            {features.length > 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-5 flex flex-wrap gap-2"
              >
                {features.map((feature) => (
                  <motion.span
                    key={feature}
                    initial={{
                      opacity: 0,
                      scale: 0.8,
                      y: 5,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.8,
                    }}
                    className="group flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3.5 py-2 text-sm font-medium text-primary"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />

                    {feature}

                    <button
                      type="button"
                      onClick={() => removeFeature(feature)}
                      aria-label={`Remove ${feature}`}
                      className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-primary/15"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </motion.span>
                ))}
              </motion.div>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-border bg-bg/50 px-5 py-8 text-center">
                <Sparkles className="mx-auto h-6 w-6 text-text-muted/50" />

                <p className="mt-2 text-sm font-medium text-text">
                  No amenities added yet
                </p>

                <p className="mt-1 text-xs text-text-muted">
                  Add features such as parking, pool, balcony or garden.
                </p>
              </div>
            )}
          </div>
        </motion.section>

        {/* =========================================================
            SUBMIT
        ========================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.36, duration: 0.5 }}
          className="sticky bottom-4 z-20 mt-6"
        >
          <div className="rounded-2xl border border-border bg-surface/95 p-3 shadow-2xl backdrop-blur-xl">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:pl-3">
              <div className="hidden items-center gap-3 sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-success/10">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-text">
                    Almost there
                  </p>

                  <p className="text-xs text-text-muted">
                    Add photos after saving these details.
                  </p>
                </div>
              </div>

              <Button
                type="submit"
                variant="gradient"
                fullWidth
                loading={createListing.isPending}
                className="h-12 shadow-lg shadow-primary/15 sm:w-auto sm:min-w-[190px]"
              >
                Save & Continue
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.form>
    </div>
  );
}

/* ================================================================
   SECTION HEADING
================================================================ */

function SectionHeading({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        {icon}
      </div>

      <div>
        <h2 className="font-heading text-lg font-bold text-text sm:text-xl">
          {title}
        </h2>

        <p className="mt-1 text-sm leading-5 text-text-muted">{description}</p>
      </div>
    </div>
  );
}

/* ================================================================
   SMALL INFO CARD
================================================================ */

function InfoCard({
  icon,
  label,
  value,
  className = "",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-border bg-bg p-4 ${className}`}>
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wide text-text-muted">
            {label}
          </p>

          <p className="mt-0.5 truncate text-sm font-semibold text-text">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}
