import { SelectHTMLAttributes, forwardRef, useId } from "react";
import { cn } from "@/lib/utils";
import { Field, type FieldProps } from "./Field";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldProps {
  options: ReadonlyArray<{ value: string; label: string }>;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, hideLabel, options, className, id, ...props }, ref) => {
    const generated = useId();
    const selectId = id ?? generated;

    return (
      <Field id={selectId} label={label} error={error} hint={hint} hideLabel={hideLabel}>
        <select
          id={selectId}
          ref={ref}
          aria-invalid={!!error}
          className={cn("control pr-8", className)}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>
    );
  },
);
Select.displayName = "Select";
