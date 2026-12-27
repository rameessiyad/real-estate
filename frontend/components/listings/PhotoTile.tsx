"use client";

import { ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";
import { motion } from "framer-motion";

/** Preview of an uploaded photo (url) or a not-yet-uploaded file. */
export function PhotoTile({
  url,
  file,
  alt,
  badge,
  busy,
  disabled,
  onRemove,
  onMoveLeft,
  onMoveRight,
  moving,
}: {
  url?: string;
  file?: File;
  alt: string;
  badge?: string;
  busy?: boolean;
  disabled?: boolean;
  onRemove: () => void;
  onMoveLeft?: () => void;
  onMoveRight?: () => void;
  moving?: boolean;
}) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative aspect-square overflow-hidden rounded-lg border border-border bg-surface-muted"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={alt}
        className="h-full w-full object-cover"
        ref={
          file
            ? (node) => {
                if (!node) return;
                const preview = URL.createObjectURL(file);
                node.src = preview;
                return () => URL.revokeObjectURL(preview);
              }
            : undefined
        }
      />
      {badge && (
        <span className="absolute left-2 top-2 rounded bg-white px-2 py-0.5 text-xs font-bold text-ink">{badge}</span>
      )}
      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        aria-label={`Remove ${alt}`}
        className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-md bg-black/70 text-white hover:bg-[#b3261e] disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
      </button>
      {(onMoveLeft || onMoveRight) && (
        <div className="absolute inset-x-2 bottom-2 flex justify-between">
          {[
            { run: onMoveLeft, Icon: ChevronLeft, label: "earlier" },
            { run: onMoveRight, Icon: ChevronRight, label: "later" },
          ].map(({ run, Icon, label }) => (
            <button
              key={label}
              type="button"
              onClick={run}
              disabled={!run || moving}
              aria-label={`Move ${alt} ${label}`}
              className="flex h-9 w-9 items-center justify-center rounded-md bg-black/70 text-white disabled:invisible"
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      )}
    </motion.li>
  );
}
