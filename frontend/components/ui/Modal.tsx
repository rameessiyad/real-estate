"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  variant?: "dialog" | "drawer" | "lightbox";
  children: React.ReactNode;
}

/** Built on <dialog>, which provides focus trapping, Escape and an inert page. */
export function Modal({ open, onClose, title, variant = "dialog", children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="modal"
      data-variant={variant}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        // A click on the dialog element itself is a click on the backdrop.
        if (event.target === ref.current) onClose();
      }}
    >
      {open && (
        <div>
          <div className="flex items-center justify-between gap-4 px-5 pt-4">
            <h2 className="font-heading text-xl font-semibold">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-2 flex h-10 w-10 items-center justify-center rounded-md opacity-70 hover:opacity-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="px-5 pb-5 pt-3">{children}</div>
        </div>
      )}
    </dialog>
  );
}
