"use client";

import { ErrorState } from "@/components/ui/EmptyState";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <ErrorState className="w-full max-w-lg" description="This page hit an unexpected problem." onRetry={reset} />
    </main>
  );
}
