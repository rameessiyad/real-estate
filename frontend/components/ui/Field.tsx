import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  hideLabel?: boolean;
}

/** Label + control + hint/error wrapper shared by Input, Select and Textarea. */
export function Field({
  id,
  label,
  error,
  hint,
  hideLabel,
  className,
  children,
}: FieldProps & { id: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className={cn("text-sm font-semibold text-text", hideLabel && "sr-only")}>
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="flex animate-[field-error_0.2s_ease-out] items-center gap-1.5 text-xs font-medium text-danger">
          <AlertCircle aria-hidden className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-text-muted">{hint}</p>
      )}
    </div>
  );
}
