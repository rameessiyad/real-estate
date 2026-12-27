import type { LucideIcon } from "lucide-react";
import { EmptyState, ErrorState } from "./EmptyState";
import { FadeIn } from "./FadeIn";
import { RowsSkeleton } from "./Skeleton";

interface QueryListProps<T> {
  query: { data?: T[]; isLoading: boolean; isError: boolean; refetch: () => void };
  empty: { icon: LucideIcon; title: string; description: string; action?: React.ReactNode };
  skeleton?: React.ReactNode;
  children: (items: T[]) => React.ReactNode;
}

/** One place for the loading / error / empty / content states of a list. */
export function QueryList<T>({ query, empty, skeleton, children }: QueryListProps<T>) {
  if (query.isLoading) return skeleton ?? <RowsSkeleton />;
  // Keep showing cached rows if only a background refresh failed.
  if (query.isError && !query.data) return <ErrorState onRetry={query.refetch} />;
  if (!query.data?.length) return <EmptyState {...empty} />;
  return <FadeIn>{children(query.data)}</FadeIn>;
}
