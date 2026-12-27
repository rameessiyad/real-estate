import type { LucideIcon } from "lucide-react";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
  /** "h1" when this is the whole page. */
  heading?: "h1" | "h2";
}

export function EmptyState({ icon: Icon, title, description, action, className, heading: Heading = "h2" }: EmptyStateProps) {
  return (
    <div className={cn("card border-dashed px-6 py-16 text-center", className)}>
      <Icon aria-hidden className="mx-auto h-8 w-8 text-accent" strokeWidth={1.5} />
      <Heading className="mt-4 font-heading text-2xl font-semibold text-text">{title}</Heading>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-muted">{description}</p>
      {action && <div className="mt-6 flex justify-center gap-3">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this right now. Check your connection and try again.",
  onRetry,
  className,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <EmptyState
      icon={AlertTriangle}
      title={title}
      description={description}
      className={className}
      action={onRetry && <Button variant="outline" onClick={onRetry}>Try again</Button>}
    />
  );
}
