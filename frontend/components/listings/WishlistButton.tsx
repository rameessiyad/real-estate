"use client";

import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useWishlist } from "@/hooks/useWishlist";
import { cn } from "@/lib/utils";

export function WishlistButton({
  listingId,
  title,
  className,
}: {
  listingId: string;
  title: string;
  className?: string;
}) {
  const { saved, pending, toggle } = useWishlist(listingId);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      onClick={toggle}
      disabled={pending}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white text-ink shadow-sm transition-colors hover:text-[#b3261e]",
        saved && "text-[#b3261e]",
        className,
      )}
    >
      {/* Pops when the state changes. */}
      <motion.span key={String(saved)} initial={saved ? { scale: 0.6 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
        <Heart className={cn("h-4.5 w-4.5", saved && "fill-current")} />
      </motion.span>
    </motion.button>
  );
}
