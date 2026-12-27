"use client";

import { useState } from "react";
import { setSessionExpiredHandler } from "@/lib/api/client";
import { authKeys } from "@/hooks/useAuth";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  // useState (not a module-level singleton) so each request gets its own
  // client on the server, and the client instance survives Fast Refresh
  const [queryClient] = useState(() => {
    const client = new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 min — tune per query later if needed
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
    });
    setSessionExpiredHandler(() => {
      client.setQueryData(authKeys.currentUser, null);
      client.removeQueries({ queryKey: ["wishlist"] });
    });
    return client;
  });

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === "development" && (
        <ReactQueryDevtools initialIsOpen={false} />
      )}
    </QueryClientProvider>
  );
}
