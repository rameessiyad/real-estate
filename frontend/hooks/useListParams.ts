import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** Filters and page kept in the URL. Changing a filter returns to page 1. */
export function useListParams() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function set(updates: Record<string, string | undefined>) {
    const next = new URLSearchParams(params.toString());
    if (!("page" in updates)) next.delete("page");
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  }

  return {
    get: (key: string) => params.get(key) ?? "",
    page: Math.max(1, Math.floor(Number(params.get("page"))) || 1),
    set,
    setPage: (page: number) => set({ page: page > 1 ? String(page) : undefined }),
  };
}
