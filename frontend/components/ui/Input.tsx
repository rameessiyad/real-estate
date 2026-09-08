import { InputHTMLAttributes, forwardRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, className, id, ...props }, ref) => {
    const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="text-sm font-medium text-text">
          {label}
        </label>

        <div className="relative group">
          {icon && (
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted/70 transition-colors group-focus-within:text-primary">
              {icon}
            </span>
          )}

          <input
            id={inputId}
            ref={ref}
            className={cn(
              "h-12 w-full rounded-xl border-2 border-border bg-surface px-4 text-[15px] text-text outline-none transition-all duration-200 ease-out placeholder:text-text-muted/60",
              "hover:border-text-muted",
              "focus:border-primary",
              icon && "pl-10",
              error &&
                "border-danger focus:border-danger focus:shadow-[0_0_0_4px_rgba(239,68,68,0.15)]",
              className,
            )}
            {...props}
          />
        </div>

        {error && (
          <span className="flex items-center gap-1 text-xs font-medium text-danger">
            <svg
              className="h-3.5 w-3.5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
              />
            </svg>
            {error}
          </span>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
