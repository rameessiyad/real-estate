"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { LISTING_TYPE_OPTIONS, PROPERTY_TYPE_OPTIONS } from "@/lib/constants/listings";
import { Button } from "@/components/ui/Button";
import { WizardHeader } from "./WizardHeader";

export function CreateListingWizard() {
  const router = useRouter();
  const [listingType, setListingType] = useState<string | null>(null);
  const choosing = listingType ? "property" : "listing";
  const options = listingType ? PROPERTY_TYPE_OPTIONS : LISTING_TYPE_OPTIONS;

  function select(value: string) {
    if (!listingType) return setListingType(value);
    router.push(`/listings/create/details?listingType=${listingType}&propertyType=${value}`);
  }

  return (
    <div>
      <WizardHeader
        step={1}
        title={listingType ? "What kind of property is it?" : "Are you selling or renting?"}
        description="Choose one to continue."
      />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={choosing}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.18 }}
          className="grid gap-4 sm:grid-cols-2"
        >
          {options.map(({ value, label, description, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => select(value)}
              className="card group flex items-center gap-4 p-5 text-left transition-colors hover:border-primary"
            >
              <Icon aria-hidden className="h-7 w-7 shrink-0 text-primary" strokeWidth={1.5} />
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{label}</span>
                <span className="block text-sm text-text-muted">{description}</span>
              </span>
              <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-text-muted transition-transform group-hover:translate-x-1" />
            </button>
          ))}
        </motion.div>
      </AnimatePresence>

      {listingType && (
        <Button variant="ghost" className="mt-6" onClick={() => setListingType(null)}>
          <ChevronLeft className="h-4 w-4" /> Back
        </Button>
      )}
    </div>
  );
}
