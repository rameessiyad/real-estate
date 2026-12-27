"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Plus, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { UserMenu } from "@/components/auth/UserMenu";
import { PostListingButton } from "@/components/listings/PostListingButton";
import { useCurrentUser, useLogout } from "@/hooks/useAuth";

const navLinks = [
  { label: "All properties", href: "/listings" },
  { label: "Buy", href: "/listings?type=buy" },
  { label: "Rent", href: "/listings?type=rent" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { data: user, isLoading } = useCurrentUser();
  const logout = useLogout();
  const close = () => setMobileOpen(false);

  const mobileLink = "rounded-md px-3 py-3 text-[15px] font-medium text-text hover:bg-surface-muted";

  return (
    <header
      className="sticky top-0 z-40 border-b border-border bg-surface"
      onKeyDown={(event) => event.key === "Escape" && close()}
    >
      <nav aria-label="Main" className="container-page flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-10">
          <Logo />
          <div className="hidden items-center gap-7 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className="text-sm font-semibold text-text-muted transition-colors hover:text-text aria-[current=page]:text-text"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user && <NotificationBell />}
          <div className="hidden items-center gap-2 md:flex">
            {isLoading ? (
              <span className="h-9 w-24 animate-pulse rounded-md bg-surface-muted" />
            ) : user ? (
              <>
                <PostListingButton />
                <UserMenu />
              </>
            ) : (
              <>
                <ButtonLink href="/login" variant="ghost" size="sm">Log in</ButtonLink>
                <ButtonLink href="/listings/create" size="sm">
                  <Plus className="h-4 w-4" /> List property
                </ButtonLink>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-md text-text md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-border bg-surface md:hidden"
          >
            <div className="container-page flex flex-col gap-1 py-4">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href} onClick={close} className={mobileLink}>
                  {link.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-1 border-t border-border pt-3">
                {user ? (
                  <>
                    <Link href="/dashboard" onClick={close} className={mobileLink}>Dashboard</Link>
                    <Link href="/dashboard/profile" onClick={close} className={mobileLink}>Profile</Link>
                    {user.role === "ADMIN" && (
                      <Link href="/admin" onClick={close} className={mobileLink}>Admin</Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        logout.mutate(undefined, { onSuccess: () => router.push("/") });
                      }}
                      className={`${mobileLink} text-left text-danger`}
                    >
                      Log out
                    </button>
                  </>
                ) : (
                  <ButtonLink href="/login" variant="outline" onClick={close}>Log in</ButtonLink>
                )}
                <ButtonLink href="/listings/create" onClick={close} className="mt-2">
                  <Plus className="h-4 w-4" /> List property
                </ButtonLink>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
