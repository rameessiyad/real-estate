"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

export function PhotoDropzone({ onFiles }: { onFiles: (files: File[]) => void }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          onFiles(Array.from(e.dataTransfer.files));
        }}
        className={cn(
          "flex min-h-52 w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-border-strong px-6 py-10 text-center transition-colors hover:border-primary",
          dragging && "border-primary bg-primary/10",
        )}
      >
        <Upload aria-hidden className="h-8 w-8 text-primary" strokeWidth={1.5} />
        <span className="mt-4 font-bold">{dragging ? "Drop your photos here" : "Drag photos here or click to browse"}</span>
        <span className="mt-1 text-sm text-text-muted">JPG, PNG or WEBP · up to 10 MB each · 10 per upload</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []));
          e.target.value = ""; // allow re-selecting a removed file
        }}
      />
    </>
  );
}
