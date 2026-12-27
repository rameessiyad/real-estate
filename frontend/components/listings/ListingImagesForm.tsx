"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Upload } from "lucide-react";
import {
  useDeleteListingImage,
  useListing,
  usePublishListing,
  useReorderListingImages,
  useUploadListingImages,
} from "@/hooks/useListings";
import { useCurrentUser } from "@/hooks/useAuth";
import { errorMessage } from "@/lib/utils/format";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { FormSection } from "./FormSection";
import { PhotoDropzone } from "./PhotoDropzone";
import { PhotoTile } from "./PhotoTile";
import { WizardHeader } from "./WizardHeader";

// Mirrors the API's upload limits.
const MAX_FILES = 10;
const MAX_SIZE = 10 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const grid = "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4";

export function ListingImagesForm({ listingId }: { listingId: string }) {
  const router = useRouter();
  const toast = useToast();
  const { data: listing, isLoading, isError, refetch } = useListing(listingId);
  const upload = useUploadListingImages(listingId);
  const remove = useDeleteListingImage(listingId);
  const publish = usePublishListing(listingId);
  const reorder = useReorderListingImages(listingId);
  const { data: user } = useCurrentUser();
  const [pending, setPending] = useState<File[]>([]);

  if (isLoading) return <Skeleton className="h-96" />;
  if (isError || !listing) return <ErrorState onRetry={() => refetch()} />;

  if (listing.ownerId !== user?.id) {
    return <ErrorState title="Not your listing" description="Only the owner can manage these photos." />;
  }

  const uploaded = listing.images;
  const isDraft = listing.status === "DRAFT";

  function addFiles(files: File[]) {
    const valid = files.filter((f) => TYPES.includes(f.type) && f.size <= MAX_SIZE);
    if (valid.length < files.length) toast("Some files were skipped: use JPG, PNG or WEBP under 10 MB.", "error");
    if (pending.length + valid.length > MAX_FILES) toast(`You can upload ${MAX_FILES} photos at a time.`, "error");
    setPending([...pending, ...valid].slice(0, MAX_FILES));
  }

  const uploadPending = () =>
    upload.mutate(pending, {
      onSuccess: () => {
        setPending([]);
        toast("Photos uploaded");
      },
    });

  const publishListing = () =>
    publish.mutate(undefined, {
      onSuccess: () => {
        toast("Your listing is live");
        router.push(`/listings/${listingId}`);
      },
    });

  const error = upload.error ?? remove.error ?? reorder.error ?? publish.error;

  function move(from: number, to: number) {
    const ids = uploaded.map((image) => image.id);
    ids.splice(to, 0, ...ids.splice(from, 1));
    reorder.mutate(ids);
  }

  return (
    <div>
      <WizardHeader
        step={3}
        title={isDraft ? "Add photos and publish" : "Manage photos"}
        description={listing.title}
      />

      {error && (
        <p role="alert" className="mb-5 rounded-md bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          {errorMessage(error)}
        </p>
      )}

      <FormSection title="Property photos" description="Show the exterior, main rooms and surroundings. Keep them accurate.">
        <PhotoDropzone onFiles={addFiles} />

        {pending.length > 0 && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold">Ready to upload ({pending.length})</p>
              <Button size="sm" onClick={uploadPending} loading={upload.isPending}>
                {!upload.isPending && <Upload className="h-4 w-4" />} Upload
              </Button>
            </div>
            <ul className={grid}>
              {pending.map((file, i) => (
                <PhotoTile
                  key={`${file.name}-${file.lastModified}-${i}`}
                  file={file}
                  alt={file.name}
                  disabled={upload.isPending}
                  onRemove={() => setPending(pending.filter((_, index) => index !== i))}
                />
              ))}
            </ul>
          </div>
        )}

        <div>
          <p className="text-sm font-bold">Uploaded ({uploaded.length})</p>
          {uploaded.length ? (
            <ul className={grid} aria-busy={reorder.isPending}>
              {uploaded.map((image, i) => (
                <PhotoTile
                  key={image.id}
                  url={image.url}
                  alt={`Property photo ${i + 1}`}
                  badge={i === 0 ? "Cover" : undefined}
                  disabled={remove.isPending}
                  busy={remove.isPending && remove.variables === image.id}
                  onRemove={() => remove.mutate(image.id)}
                  onMoveLeft={i > 0 ? () => move(i, i - 1) : undefined}
                  onMoveRight={i < uploaded.length - 1 ? () => move(i, i + 1) : undefined}
                  moving={reorder.isPending}
                />
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-text-muted">Nothing uploaded yet. The first photo becomes the cover.</p>
          )}
        </div>
      </FormSection>

      <div className="card mt-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-text-muted">
          {!isDraft
            ? "This listing is already published."
            : uploaded.length
              ? "Ready when you are. Publishing makes the listing public."
              : "Upload at least one photo to publish."}
        </p>
        <div className="flex gap-3">
          <ButtonLink href={`/listings/${listingId}`} variant="outline" className="flex-1">
            {isDraft ? "Finish later" : "View listing"}
          </ButtonLink>
          {isDraft && (
            <Button className="flex-1" onClick={publishListing} loading={publish.isPending} disabled={!uploaded.length || pending.length > 0}>
              Publish <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
