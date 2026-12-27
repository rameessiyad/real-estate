import { InputHTMLAttributes, ReactNode, forwardRef, useId } from "react";
import { cn } from "@/lib/utils";
import { Field, type FieldProps } from "./Field";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, FieldProps {
  icon?: ReactNode;
  /** Control rendered inside the right edge, e.g. a password toggle. */
  trailing?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, hideLabel, icon, trailing, className, id, ...props }, ref) => {
    const generated = useId();
    const inputId = id ?? generated;

    return (
      <Field id={inputId} label={label} error={error} hint={hint} hideLabel={hideLabel}>
        <div className="relative">
          {icon && (
            <span aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted">
              {icon}
            </span>
          )}
          <input
            id={inputId}
            ref={ref}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : undefined}
            className={cn("control", icon && "pl-10", trailing && "pr-11", className)}
            {...props}
          />
          {trailing && <span className="absolute right-1 top-1/2 -translate-y-1/2">{trailing}</span>}
        </div>
      </Field>
    );
  },
);
Input.displayName = "Input";
