"use client";

import { useState, useRef } from "react";

import { useRouter } from "next/navigation";

import { AxiosError } from "axios";

import { motion, AnimatePresence } from "framer-motion";

import {
  Upload,
  X,
  Loader2,
  ImageIcon,
  CheckCircle2,
  Camera,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Star,
} from "lucide-react";

import {
  useListing,
  useUploadListingImages,
  useDeleteListingImage,
  usePublishListing,
} from "@/hooks/useListings";

import { Button } from "@/components/ui/Button";

export function ListingImagesForm({ listingId }: { listingId: string }) {
  const router = useRouter();

  const { data: listing, isLoading } = useListing(listingId);

  const uploadImages = useUploadListingImages(listingId);

  const deleteImage = useDeleteListingImage(listingId);

  const publishListing = usePublishListing(listingId);

  const [pendingFiles, setPendingFiles] = useState<File[]>([]);

  const [isDragging, setIsDragging] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  /* ============================================================
     FILE SELECTION
  ============================================================ */

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList) return;

    const files = Array.from(fileList);

    setPendingFiles((prev) => [...prev, ...files]);
  };

  const removePending = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = () => {
    if (!pendingFiles.length) return;

    uploadImages.mutate(pendingFiles, {
      onSuccess: () => {
        setPendingFiles([]);
      },
    });
  };

  /* ============================================================
     DRAG EVENTS
  ============================================================ */

  const handleDragOver = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault();

    setIsDragging(false);

    const files = event.dataTransfer.files;

    handleFilesSelected(files);
  };

  /* ============================================================
     PUBLISH
  ============================================================ */

  const handlePublish = () => {
    publishListing.mutate(undefined, {
      onSuccess: () => {
        router.push(`/listings/${listingId}`);
      },
    });
  };

  /* ============================================================
     ERRORS
  ============================================================ */

  const uploadError =
    uploadImages.error instanceof AxiosError
      ? (uploadImages.error.response?.data?.message ??
        "Upload failed. Please try again.")
      : uploadImages.isError
        ? "Something went wrong while uploading."
        : null;

  const publishError =
    publishListing.error instanceof AxiosError
      ? (publishListing.error.response?.data?.message ??
        "Couldn't publish. Please try again.")
      : publishListing.isError
        ? "Something went wrong while publishing."
        : null;

  /* ============================================================
     DATA
  ============================================================ */

  const uploadedImages = listing?.images ?? [];

  const hasImages = uploadedImages.length > 0;

  const totalPhotos = uploadedImages.length + pendingFiles.length;

  /* ============================================================
     LOADING
  ============================================================ */

  if (isLoading) {
    return (
      <div className="rounded-[32px] border border-border bg-surface p-8 shadow-xl">
        <div className="animate-pulse">
          <div className="h-8 w-48 rounded-lg bg-surface-muted" />

          <div className="mt-3 h-4 w-80 rounded bg-surface-muted" />

          <div className="mt-8 h-72 rounded-3xl bg-surface-muted" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="relative">
        {/* ========================================================
            MAIN CARD
        ========================================================= */}

        <div className="overflow-hidden rounded-[32px] border border-border bg-surface shadow-2xl shadow-black/5">
          {/* Header */}
          <div className="relative overflow-hidden px-5 py-7 sm:px-8 lg:px-10">
            {/* Background glow */}
            <div className="pointer-events-none absolute right-0 top-0 h-48 w-80 rounded-full bg-primary/5 blur-3xl" />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <motion.div
                  initial={{
                    opacity: 0,
                    scale: 0.8,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                  }}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--color-primary),var(--color-accent))] text-white shadow-lg shadow-primary/20"
                >
                  <Camera className="h-5 w-5" />
                </motion.div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                      Almost finished
                    </span>

                    <Sparkles className="h-3.5 w-3.5 text-accent" />
                  </div>

                  <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
                    Add photos
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-text-muted sm:text-base">
                    Great photos help your property stand out and attract more
                    genuine responses.
                  </p>
                </div>
              </div>

              {/* Listing title */}
              {listing?.title && (
                <div className="max-w-full rounded-2xl border border-border bg-bg px-4 py-3 sm:max-w-xs">
                  <p className="text-[11px] uppercase tracking-wide text-text-muted">
                    Listing
                  </p>

                  <p className="mt-1 truncate text-sm font-bold text-text">
                    {listing.title}
                  </p>
                </div>
              )}
            </div>

            {/* Progress */}
            <div className="mt-8">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-text">
                  Photos & publishing
                </span>

                <span className="font-medium text-text-muted">Step 3 of 3</span>
              </div>

              <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{
                    duration: 0.8,
                    ease: "easeOut",
                  }}
                  className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-primary),var(--color-accent))]"
                />
              </div>

              <div className="mt-3 flex items-center gap-3 text-xs text-text-muted">
                <StepItem number="1" label="Type" completed />

                <div className="h-px flex-1 bg-primary/30" />

                <StepItem number="2" label="Details" completed />

                <div className="h-px flex-1 bg-primary/30" />

                <StepItem number="3" label="Photos" active />
              </div>
            </div>
          </div>

          {/* ========================================================
              BODY
          ========================================================= */}

          <div className="border-t border-border px-5 py-7 sm:px-8 lg:px-10">
            {/* Errors */}
            <AnimatePresence>
              {uploadError && (
                <motion.div
                  initial={{
                    opacity: 0,
                    y: -8,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    y: -8,
                  }}
                  className="mb-5 rounded-2xl border border-danger/10 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
                >
                  {uploadError}
                </motion.div>
              )}

              {publishError && (
                <motion.div
                  initial={{
                    opacity: 0,
                    y: -8,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="mb-5 rounded-2xl border border-danger/10 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
                >
                  {publishError}
                </motion.div>
              )}
            </AnimatePresence>

            {/* ====================================================
                PHOTO COUNTER
            ===================================================== */}

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-heading text-xl font-bold text-text">
                  Property photos
                </h2>

                <p className="mt-1 text-sm text-text-muted">
                  Upload clear photos of the exterior, rooms, amenities and
                  surroundings.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                <ImageIcon className="h-3.5 w-3.5" />
                {totalPhotos} {totalPhotos === 1 ? "photo" : "photos"}
              </div>
            </div>

            {/* ====================================================
                UPLOAD AREA
            ===================================================== */}

            <motion.button
              type="button"
              whileHover={{
                scale: 1.005,
              }}
              whileTap={{
                scale: 0.995,
              }}
              onClick={() => inputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`group relative flex min-h-[260px] w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed px-6 py-10 text-center transition-all duration-300 ${
                isDragging
                  ? "border-primary bg-primary/10"
                  : "border-border bg-bg hover:border-primary/50 hover:bg-primary/[0.03]"
              }`}
            >
              {/* Animated background */}
              <motion.div
                animate={{
                  scale: isDragging ? 1.2 : [1, 1.08, 1],
                  opacity: isDragging ? 0.3 : [0.15, 0.25, 0.15],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute h-40 w-40 rounded-full bg-primary/20 blur-3xl"
              />

              {/* Upload icon */}
              <motion.div
                animate={{
                  y: isDragging ? -8 : [0, -5, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-sm transition-colors group-hover:bg-primary group-hover:text-white"
              >
                <Upload className="h-7 w-7" />
              </motion.div>

              <div className="relative mt-5">
                <p className="font-heading text-lg font-bold text-text">
                  {isDragging
                    ? "Drop your photos here"
                    : "Upload your property photos"}
                </p>

                <p className="mt-2 text-sm text-text-muted">
                  Drag &amp; drop or click to browse
                </p>

                <p className="mt-1 text-xs text-text-muted/80">
                  PNG or JPG · Up to 10MB per image
                </p>
              </div>

              {/* Browse button */}
              <span className="relative mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/15 transition-transform group-hover:scale-105">
                <ImageIcon className="h-4 w-4" />
                Select photos
              </span>

              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(event) => handleFilesSelected(event.target.files)}
              />
            </motion.button>

            {/* ====================================================
                PENDING PHOTOS
            ===================================================== */}

            <AnimatePresence>
              {pendingFiles.length > 0 && (
                <motion.div
                  initial={{
                    opacity: 0,
                    height: 0,
                  }}
                  animate={{
                    opacity: 1,
                    height: "auto",
                  }}
                  exit={{
                    opacity: 0,
                    height: 0,
                  }}
                  className="mt-8 overflow-hidden"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-text">
                        Ready to upload
                      </p>

                      <p className="mt-1 text-xs text-text-muted">
                        {pendingFiles.length}{" "}
                        {pendingFiles.length === 1 ? "photo" : "photos"}{" "}
                        selected
                      </p>
                    </div>

                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handleUpload}
                      loading={uploadImages.isPending}
                      className="gap-2"
                    >
                      <Upload className="h-4 w-4" />
                      Upload
                    </Button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {pendingFiles.map((file, index) => (
                      <PendingImage
                        key={`${file.name}-${index}`}
                        file={file}
                        index={index}
                        onRemove={() => removePending(index)}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ====================================================
                UPLOADED PHOTOS
            ===================================================== */}

            {hasImages && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: 15,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                className="mt-9"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-sm font-bold text-text">
                      Uploaded photos
                    </p>

                    <p className="mt-1 text-xs text-text-muted">
                      Your first photo will be used as the cover image.
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-medium text-success">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {uploadedImages.length} uploaded
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {uploadedImages.map((image, index) => (
                    <UploadedImage
                      key={image.id}
                      image={image}
                      index={index}
                      deleting={deleteImage.isPending}
                      onDelete={() => deleteImage.mutate(image.id)}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {/* ====================================================
                EMPTY STATE
            ===================================================== */}

            {!hasImages && pendingFiles.length === 0 && (
              <div className="mt-6 rounded-2xl border border-dashed border-border bg-bg/50 px-5 py-7 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-surface-muted">
                  <ImageIcon className="h-5 w-5 text-text-muted" />
                </div>

                <p className="mt-3 text-sm font-semibold text-text">
                  No photos uploaded yet
                </p>

                <p className="mt-1 text-xs text-text-muted">
                  Add a few photos above to make your listing more attractive.
                </p>
              </div>
            )}

            {/* ====================================================
                PHOTO TIPS
            ===================================================== */}

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <PhotoTip
                icon={<Star className="h-4 w-4" />}
                title="Start with your best"
                description="Use your most attractive exterior or living room photo first."
              />

              <PhotoTip
                icon={<Sparkles className="h-4 w-4" />}
                title="Show the details"
                description="Include bedrooms, bathrooms, kitchen, balcony and amenities."
              />

              <PhotoTip
                icon={<ShieldCheck className="h-4 w-4" />}
                title="Keep it authentic"
                description="Use clear, honest photos that accurately represent the property."
              />
            </div>
          </div>

          {/* ========================================================
              FOOTER
          ========================================================= */}

          <div className="border-t border-border bg-bg/60 px-5 py-5 sm:px-8 lg:px-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/10">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-text">
                    Your listing is almost ready
                  </p>

                  <p className="mt-0.5 text-xs text-text-muted">
                    You can publish once at least one photo is uploaded.
                  </p>
                </div>
              </div>

              <div className="flex w-full gap-3 sm:w-auto">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => router.push(`/listings/${listingId}`)}
                  className="flex-1 sm:min-w-[130px] sm:flex-none"
                >
                  Finish later
                </Button>

                <Button
                  type="button"
                  variant="gradient"
                  onClick={handlePublish}
                  loading={publishListing.isPending}
                  disabled={!hasImages}
                  className="flex-1 shadow-lg shadow-primary/15 sm:min-w-[170px] sm:flex-none"
                >
                  Publish listing
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================
   STEP ITEM
================================================================ */

function StepItem({
  number,
  label,
  completed = false,
  active = false,
}: {
  number: string;
  label: string;
  completed?: boolean;
  active?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-1.5 ${
        active ? "font-semibold text-primary" : ""
      }`}
    >
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
          completed || active
            ? "bg-primary text-white"
            : "bg-surface-muted text-text-muted"
        }`}
      >
        {completed ? <CheckCircle2 className="h-3 w-3" /> : number}
      </span>

      <span className="hidden sm:inline">{label}</span>
    </div>
  );
}

/* ================================================================
   PENDING IMAGE
================================================================ */

function PendingImage({
  file,
  index,
  onRemove,
}: {
  file: File;
  index: number;
  onRemove: () => void;
}) {
  const preview = URL.createObjectURL(file);

  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: 0.9,
      }}
      animate={{
        opacity: 1,
        scale: 1,
      }}
      whileHover={{
        y: -3,
      }}
      className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={preview}
        alt={file.name}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

      {/* Number */}
      <div className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg bg-black/50 text-xs font-bold text-white backdrop-blur-sm">
        {index + 1}
      </div>

      {/* Remove */}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
        className="absolute right-2 top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-black/60 text-white opacity-0 backdrop-blur-sm transition-all hover:scale-105 hover:bg-danger group-hover:opacity-100"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      {/* File name */}
      <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 transition-opacity group-hover:opacity-100">
        <p className="truncate text-[10px] font-medium text-white">
          {file.name}
        </p>
      </div>
    </motion.div>
  );
}

/* ================================================================
   UPLOADED IMAGE
================================================================ */

function UploadedImage({
  image,
  index,
  deleting,
  onDelete,
}: {
  image: {
    id: string;
    url: string;
  };
  index: number;
  deleting: boolean;
  onDelete: () => void;
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: 0.92,
      }}
      animate={{
        opacity: 1,
        scale: 1,
      }}
      whileHover={{
        y: -4,
      }}
      className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.url}
        alt={`Property photo ${index + 1}`}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

      {/* Cover badge */}
      {index === 0 && (
        <div className="absolute left-2 top-2 flex items-center gap-1 rounded-lg bg-white/90 px-2 py-1 text-[10px] font-bold text-text shadow-sm backdrop-blur-sm">
          <Star className="h-3 w-3 fill-current text-yellow-500" />
          Cover
        </div>
      )}

      {/* Photo number */}
      {index !== 0 && (
        <div className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg bg-black/50 text-xs font-bold text-white backdrop-blur-sm">
          {index + 1}
        </div>
      )}

      {/* Delete */}
      <button
        type="button"
        onClick={onDelete}
        disabled={deleting}
        aria-label="Delete photo"
        className="absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-black/60 text-white opacity-0 backdrop-blur-sm transition-all hover:bg-danger group-hover:opacity-100 disabled:cursor-not-allowed"
      >
        {deleting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <X className="h-3.5 w-3.5" />
        )}
      </button>

      {/* Bottom label */}
      <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 transition-opacity group-hover:opacity-100">
        <p className="text-xs font-medium text-white">Photo {index + 1}</p>
      </div>
    </motion.div>
  );
}

/* ================================================================
   PHOTO TIP
================================================================ */

function PhotoTip({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-bg p-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
        {icon}
      </div>

      <p className="mt-3 text-sm font-semibold text-text">{title}</p>

      <p className="mt-1 text-xs leading-5 text-text-muted">{description}</p>
    </div>
  );
}
