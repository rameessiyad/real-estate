"use client";

import { useRouter } from "next/navigation";
import { useCurrentUser, useLogout } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { PageTitle } from "./DashboardShell";
import { PasswordForm } from "./PasswordForm";

export function Settings() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const logout = useLogout();
  if (!user) return null;

  return (
    <div className="max-w-xl">
      <PageTitle title="Account settings" />
      <div className="space-y-6">
        <section className="card p-5 sm:p-6">
          <h2 className="font-heading text-xl font-semibold">Account</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div><dt className="text-text-muted">Email</dt><dd className="break-all font-semibold">{user.email}</dd></div>
            <div><dt className="text-text-muted">Account type</dt><dd className="font-semibold">{user.role === "ADMIN" ? "Administrator" : "Member"}</dd></div>
          </dl>
          <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-sm font-semibold">
            Theme <ThemeToggle />
          </div>
        </section>
        <section className="card p-5 sm:p-6">
          <h2 className="mb-4 font-heading text-xl font-semibold">Password</h2>
          {user.provider === "GOOGLE" ? (
            <p className="text-sm text-text-muted">You sign in with Google, so there is no password to change.</p>
          ) : (
            <PasswordForm />
          )}
        </section>
        <Button variant="outline" loading={logout.isPending} onClick={() => logout.mutate(undefined, { onSuccess: () => router.push("/") })}>
          Log out
        </Button>
      </div>
    </div>
  );
}
