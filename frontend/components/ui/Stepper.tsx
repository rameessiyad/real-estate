import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = ["Type", "Details", "Photos & publish"];

export function Stepper({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol className="grid grid-cols-3 gap-2" aria-label="Listing progress">
      {STEPS.map((label, index) => {
        const step = index + 1;
        const done = step < current;
        const active = step === current;

        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className={cn("border-t-2 pt-3", done || active ? "border-primary" : "border-border")}
          >
            <span className="flex items-center gap-1.5 text-xs font-semibold text-text-muted">
              {done && <Check aria-hidden className="h-3.5 w-3.5 text-primary" />}
              Step {step}
            </span>
            <span className={cn("mt-0.5 block text-sm font-semibold", active ? "text-text" : "text-text-muted")}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
