import { cn } from "@/lib/utils";

const TONES: Record<string, string> = {
  PUBLISHED: "text-success",
  ACTIVE: "text-success",
  RESOLVED: "text-success",
  RESPONDED: "text-success",
  PENDING: "text-accent",
  DRAFT: "text-accent",
  REVIEWING: "text-accent",
  SUSPENDED: "text-danger",
  DELETED: "text-danger",
};

const LABELS: Record<string, string> = { PENDING: "New" };

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return (
    <span className={cn("inline-block rounded bg-surface-muted px-2 py-0.5 text-xs font-bold", TONES[status] ?? "text-text-muted")}>
      {label ?? LABELS[status] ?? status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ")}
    </span>
  );
}
