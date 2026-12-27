"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function FeatureInput({
  features,
  onChange,
}: {
  features: string[];
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState("");

  function add() {
    const value = draft.trim();
    if (!value || features.includes(value)) return;
    onChange([...features, value]);
    setDraft("");
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          aria-label="Add a feature"
          placeholder="e.g. Covered parking"
          maxLength={60}
          className="control"
        />
        <Button variant="outline" onClick={add} disabled={!draft.trim()}>
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>
      {features.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-1 rounded-md bg-surface-muted py-1 pl-3 pr-1 text-sm font-medium">
              {feature}
              <button
                type="button"
                onClick={() => onChange(features.filter((f) => f !== feature))}
                aria-label={`Remove ${feature}`}
                className="flex h-7 w-7 items-center justify-center rounded hover:text-danger"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-text-muted">No features added yet.</p>
      )}
    </div>
  );
}
