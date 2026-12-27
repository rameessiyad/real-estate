import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Spinner({ label = "Loading", className }: { label?: string; className?: string }) {
  return (
    <span role="status" className={cn("inline-flex align-middle", className)}>
      <Loader2 aria-hidden className="h-4 w-4 animate-spin text-primary" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
