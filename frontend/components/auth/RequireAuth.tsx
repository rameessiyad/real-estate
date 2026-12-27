"use client";

import { Lock, ShieldAlert } from "lucide-react";
import { AxiosError } from "axios";
import { useCurrentUser } from "@/hooks/useAuth";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";

/** UI gate only — the API still enforces authentication and roles. */
export function RequireAuth({ children, role }: { children: React.ReactNode; role?: "ADMIN" }) {
  const { data: user, isLoading, error, refetch } = useCurrentUser();

  if (isLoading) return <Skeleton className="h-96" />;
  if (!user) {
    // An unreachable API is not the same as being signed out.
    if (error && !(error instanceof AxiosError && error.response?.status === 401)) {
      return <ErrorState onRetry={() => refetch()} />;
    }
    return (
      <EmptyState
        icon={Lock}
        title="Log in to continue"
        description="You need an account to see this page."
        action={<ButtonLink href="/login">Log in or sign up</ButtonLink>}
      />
    );
  }
  if (role && user.role !== role) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Access denied"
        description="This area is for administrators only."
        action={<ButtonLink href="/dashboard">Go to your dashboard</ButtonLink>}
      />
    );
  }
  return children;
}
