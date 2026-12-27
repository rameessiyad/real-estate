"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ImageIcon, Images } from "lucide-react";
import type { ListingImage } from "@/lib/api/listings";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";

export function Gallery({ images, title }: { images: ListingImage[]; title: string }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const count = images.length;

  if (!count) {
    return (
      <div className="card flex h-64 flex-col items-center justify-center gap-3 text-text-muted">
        <ImageIcon className="h-8 w-8" strokeWidth={1.5} />
        <p className="text-sm">No photos have been added yet</p>
      </div>
    );
  }

  const show = (next: number) => {
    setIndex(next);
    setOpen(true);
  };
  const step = (delta: number) => setIndex((i) => (i + delta + count) % count);
  const side = images.slice(1, 5);
  const arrow = "absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md bg-black/60 text-white hover:bg-black/80";

  return (
    <>
      <div
        className={cn(
          "relative grid h-72 gap-2 overflow-hidden rounded-lg sm:h-[28rem]",
          side.length > 0 && "lg:grid-cols-[2fr_1fr]",
        )}
      >
        <button type="button" onClick={() => show(0)} className="group relative overflow-hidden bg-surface-muted" aria-label="Open photo 1">
          <Image src={images[0].url} alt={title} fill preload sizes="(max-width: 1024px) 100vw, 66vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
        </button>
        {side.length > 0 && (
          <div className={cn("hidden gap-2 lg:grid", side.length > 2 ? "grid-cols-2" : "grid-cols-1")}>
            {side.map((image, i) => (
              <button
                key={image.id}
                type="button"
                onClick={() => show(i + 1)}
                aria-label={`Open photo ${i + 2}`}
                className={cn("group relative overflow-hidden bg-surface-muted", side.length === 3 && i === 0 && "col-span-2")}
              >
                <Image src={image.url} alt="" fill sizes="20vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              </button>
            ))}
          </div>
        )}
        {count > 1 && (
          <button type="button" onClick={() => show(0)} className="absolute bottom-3 right-3 flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-semibold text-ink shadow">
            <Images className="h-4 w-4" /> View all {count} photos
          </button>
        )}
      </div>

      <Modal variant="lightbox" title={`Photo ${index + 1} of ${count}`} open={open} onClose={() => setOpen(false)}>
        <div
          className="relative h-[70dvh]"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") step(-1);
            if (e.key === "ArrowRight") step(1);
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={images[index].id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="absolute inset-0">
              <Image src={images[index].url} alt={`${title}, photo ${index + 1}`} fill sizes="100vw" className="object-contain" />
            </motion.div>
          </AnimatePresence>
          {count > 1 && (
            <>
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={`${arrow} left-0`}>
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next photo" className={`${arrow} right-0`}>
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}
