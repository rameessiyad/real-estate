"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/useAuth";
import { AnimatePresence, motion } from "framer-motion";
import { AuthIllustration } from "@/components/auth/AuthIllustration";
import { LoginForm } from "@/components/auth/LoginForm";
import { SignupForm } from "@/components/auth/SignupForm";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export function LoginView() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const router = useRouter();
  const { data: user } = useCurrentUser();

  // Already signed in: there is nothing to do here.
  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <AuthIllustration />

      <div className="flex flex-col px-4 py-4 sm:px-8">
        <header className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </header>
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                {mode === "login" ? (
                  <LoginForm onSwitch={() => setMode("signup")} />
                ) : (
                  <SignupForm onSwitch={() => setMode("login")} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
