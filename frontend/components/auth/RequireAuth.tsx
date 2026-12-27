"use client";

import { Lock } from "lucide-react";
import { useCurrentUser } from "@/hooks/useAuth";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";

/** UI gate only — the API still enforces authentication. */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) return <Skeleton className="h-96" />;
  if (!user) {
    return (
      <EmptyState
        icon={Lock}
        title="Log in to continue"
        description="You need an account to list property and manage your profile."
        action={<ButtonLink href="/login">Log in or sign up</ButtonLink>}
      />
    );
  }
  return children;
}
