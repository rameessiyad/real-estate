import { TextareaHTMLAttributes, forwardRef, useId } from "react";
import { cn } from "@/lib/utils";
import { Field, type FieldProps } from "./Field";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldProps {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, hideLabel, className, id, rows = 5, ...props }, ref) => {
    const generated = useId();
    const textareaId = id ?? generated;

    return (
      <Field id={textareaId} label={label} error={error} hint={hint} hideLabel={hideLabel}>
        <textarea
          id={textareaId}
          ref={ref}
          rows={rows}
          aria-invalid={!!error}
          aria-describedby={error ? `${textareaId}-error` : undefined}
          className={cn("control h-auto resize-y py-3 leading-6", className)}
          {...props}
        />
      </Field>
    );
  },
);
Textarea.displayName = "Textarea";
