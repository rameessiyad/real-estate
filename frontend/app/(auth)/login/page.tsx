"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AuthIllustration } from "@/components/auth/AuthIllustration";
import { LoginForm } from "@/components/auth/LoginForm";
import { SignupForm } from "@/components/auth/SignupForm";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <AuthIllustration />

      <div className="flex items-center justify-center bg-bg px-6 py-12">
        <div className="w-full max-w-sm overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, x: mode === "login" ? -24 : 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: mode === "login" ? 24 : -24 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
            >
              {mode === "login" ? (
                <LoginForm onSwitch={() => setMode("signup")} />
              ) : (
                <SignupForm onSwitch={() => setMode("login")} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
