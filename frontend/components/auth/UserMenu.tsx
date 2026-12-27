"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, User, LogOut } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { useCurrentUser, useLogout } from "@/hooks/useAuth";

export function UserMenu() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;

  const name = user.profile ? `${user.profile.firstName} ${user.profile.lastName}`.trim() : user.email;
  const item = "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm hover:bg-surface-muted";

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-2 rounded-md p-1 hover:bg-surface-muted"
      >
        <Avatar name={name} src={user.profile?.profileImage} className="h-8 w-8 text-xs" />
        <ChevronDown aria-hidden className="h-4 w-4 text-text-muted" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.14 }}
            className="card absolute right-0 top-full mt-2 w-60 p-1.5 shadow-xl"
          >
            <div className="mb-1.5 border-b border-border px-3 pb-3 pt-2">
              <p className="truncate text-sm font-semibold">{name}</p>
              <p className="truncate text-xs text-text-muted">{user.email}</p>
            </div>
            <Link href="/profile" onClick={() => setOpen(false)} className={item}>
              <User className="h-4 w-4 text-text-muted" /> Profile
            </Link>
            <button
              type="button"
              disabled={logout.isPending}
              onClick={() => {
                logout.mutate(undefined, {
                  onSuccess: () => {
                    setOpen(false);
                    router.push("/");
                    router.refresh();
                  },
                });
              }}
              className={`${item} text-danger disabled:opacity-60`}
            >
              <LogOut className="h-4 w-4" />
              {logout.isPending ? "Logging out…" : "Log out"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
