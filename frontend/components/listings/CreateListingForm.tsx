"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateListing, type ListingDetail } from "@/lib/api/listings";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useCreateListing } from "@/hooks/useListings";
import { LISTING_TYPE_OPTIONS, PROPERTY_TYPE_OPTIONS } from "@/lib/constants/listings";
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
  listingType: initialListingType,
  propertyType: initialPropertyType,
  listing,
}: {
  listingType: string;
  propertyType: string;
  /** Present when editing an existing listing. */
  listing?: ListingDetail;
}) {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const createListing = useCreateListing();
  const editListing = useMutation({
    mutationFn: (values: CreateListingValues) =>
      // An emptied area field clears the stored value.
      updateListing(listing!.id, { ...values, area: values.area ?? null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast("Listing updated");
      router.push("/dashboard/listings");
    },
  });
  const save = listing ? editListing : createListing;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CreateListingFormInput, unknown, CreateListingValues>({
    resolver: zodResolver(createListingSchema),
    defaultValues: {
      listingType: initialListingType as CreateListingFormInput["listingType"],
      propertyType: initialPropertyType as CreateListingFormInput["propertyType"],
      bedrooms: listing?.bedrooms ?? 0,
      bathrooms: listing?.bathrooms ?? 0,
      features: listing?.features.map((f) => f.name) ?? [],
      ...(listing && {
        title: listing.title,
        description: listing.description,
        price: Number(listing.price),
        area: listing.area ? Number(listing.area) : "",
        address: listing.address ?? "",
        city: listing.city,
        state: listing.state ?? "",
        country: listing.country ?? "",
      }),
    },
  });

  const listingType = useWatch({ control, name: "listingType" });
  const propertyType = useWatch({ control, name: "propertyType" });
  const isLand = propertyType === "LAND";
  const intent = LISTING_TYPE_OPTIONS.find((l) => l.value === listingType)?.label;

  const features = useWatch({ control, name: "features" }) ?? [];
  const price = Number(useWatch({ control, name: "price" }));

  const onSubmit = (values: CreateListingValues) =>
    listing
      ? editListing.mutate(values)
      : createListing.mutate(values, {
          onSuccess: (created) => router.push(`/listings/${created.id}/images`),
        });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {listing ? (
        <header className="mb-6">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">Edit property</h1>
          <p className="mt-1 text-sm text-text-muted">Changes are visible as soon as you save.</p>
        </header>
      ) : (
        <>
          <WizardHeader
            step={2}
            title="Tell us about your property"
            description="These details are what buyers and renters will see."
          />
          <p className="mb-6 text-sm">
            <span className="font-semibold">{intent} · {propertyTypeLabel(propertyType)}</span>{" "}
            <Link href="/listings/create" className="font-semibold text-primary underline">Change</Link>
          </p>
        </>
      )}

      <div className="space-y-6">
        <FormSection title="Basic information">
          {listing && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Select label="Listing for" options={[{ value: "SALE", label: "Sale" }, { value: "RENT", label: "Rent" }]} {...register("listingType")} />
              <Select label="Property type" options={PROPERTY_TYPE_OPTIONS} {...register("propertyType")} />
            </div>
          )}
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

      {save.isError && (
        <p role="alert" className="mt-6 rounded-md bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          {errorMessage(save.error, "Couldn't save the listing. Please try again.")}
        </p>
      )}

      <div className="card sticky bottom-3 z-10 mt-6 flex flex-col gap-3 p-3 shadow-lg sm:flex-row sm:items-center sm:justify-between sm:pl-5">
        <p className="hidden text-sm text-text-muted sm:block">{listing ? "" : "Saved as a draft, then you add photos."}</p>
        <Button type="submit" loading={save.isPending}>
          {listing ? "Save changes" : "Save & continue"} <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
