"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useCreateListing } from "@/hooks/useListings";
import { LISTING_TYPE_OPTIONS } from "@/lib/constants/listings";
import {
  createListingSchema,
  type CreateListingFormInput,
  type CreateListingValues,
} from "@/lib/validation/listing";
import { errorMessage, formatPrice, propertyTypeLabel } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { FeatureInput } from "./FeatureInput";
import { FormSection } from "./FormSection";
import { WizardHeader } from "./WizardHeader";

export function CreateListingForm({
  listingType,
  propertyType,
}: {
  listingType: string;
  propertyType: string;
}) {
  const router = useRouter();
  const createListing = useCreateListing();
  const isLand = propertyType === "LAND";
  const intent = LISTING_TYPE_OPTIONS.find((l) => l.value === listingType)?.label;

  const {
    register,
    handleSubmit,
    control,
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

  const features = useWatch({ control, name: "features" }) ?? [];
  const price = Number(useWatch({ control, name: "price" }));

  const onSubmit = (values: CreateListingValues) =>
    createListing.mutate(values, {
      onSuccess: (listing) => router.push(`/listings/${listing.id}/images`),
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <WizardHeader
        step={2}
        title="Tell us about your property"
        description="These details are what buyers and renters will see."
      />

      <p className="mb-6 text-sm">
        <span className="font-semibold">{intent} · {propertyTypeLabel(propertyType)}</span>{" "}
        <Link href="/listings/create" className="font-semibold text-primary underline">Change</Link>
      </p>

      <div className="space-y-6">
        <FormSection title="Basic information">
          <Input label="Property title" placeholder="Spacious 3 BHK apartment near the metro" error={errors.title?.message} {...register("title")} />
          <Textarea label="Description" rows={6} hint="At least 20 characters. Mention condition, surroundings and parking." error={errors.description?.message} {...register("description")} />
        </FormSection>

        <FormSection title="Price and size">
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label={listingType === "RENT" ? "Rent per month (₹)" : "Price (₹)"}
              type="number"
              inputMode="numeric"
              placeholder="2500000"
              hint={price > 0 ? `Shown as ${formatPrice(price)}` : undefined}
              error={errors.price?.message}
              {...register("price")}
            />
            <Input label="Area (sq ft, optional)" type="number" placeholder="1200" error={errors.area?.message} {...register("area")} />
            {!isLand && (
              <>
                <Input label="Bedrooms" type="number" min={0} error={errors.bedrooms?.message} {...register("bedrooms")} />
                <Input label="Bathrooms" type="number" min={0} error={errors.bathrooms?.message} {...register("bathrooms")} />
              </>
            )}
          </div>
        </FormSection>

        <FormSection title="Location">
          <Input label="Address (optional)" placeholder="Street, landmark" error={errors.address?.message} {...register("address")} />
          <div className="grid gap-5 sm:grid-cols-3">
            <Input label="City" placeholder="Kochi" error={errors.city?.message} {...register("city")} />
            <Input label="State" placeholder="Kerala" error={errors.state?.message} {...register("state")} />
            <Input label="Country" placeholder="India" error={errors.country?.message} {...register("country")} />
          </div>
        </FormSection>

        <FormSection title="Features & amenities" description="Optional. Add them one at a time.">
          <FeatureInput features={features} onChange={(next) => setValue("features", next, { shouldDirty: true })} />
        </FormSection>
      </div>

      {createListing.isError && (
        <p role="alert" className="mt-6 rounded-md bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          {errorMessage(createListing.error, "Couldn't create the listing. Please try again.")}
        </p>
      )}

      <div className="card sticky bottom-3 z-10 mt-6 flex flex-col gap-3 p-3 shadow-lg sm:flex-row sm:items-center sm:justify-between sm:pl-5">
        <p className="hidden text-sm text-text-muted sm:block">Saved as a draft, then you add photos.</p>
        <Button type="submit" loading={createListing.isPending}>
          Save &amp; continue <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
