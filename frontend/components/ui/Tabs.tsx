"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string;
  tabs: ReadonlyArray<{ value: T; label: string; count?: number }>;
  value: T;
  onChange: (value: T) => void;
}) {
  const id = useId();

  return (
    <div role="group" aria-label={label} className="flex max-w-full gap-1 overflow-x-auto border-b border-border">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            "relative shrink-0 px-3 py-2.5 text-sm font-semibold text-text-muted hover:text-text",
            value === tab.value && "text-text",
          )}
        >
          {tab.label}
          {tab.count ? <span className="ml-1.5 rounded bg-surface-muted px-1.5 text-xs">{tab.count}</span> : null}
          {value === tab.value && (
            <motion.span layoutId={id} className="absolute inset-x-0 bottom-0 h-0.5 bg-primary" />
          )}
        </button>
      ))}
    </div>
  );
}
