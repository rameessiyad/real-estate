"use client";

import { motion } from "framer-motion";
import { Home, MapPin, TrendingUp, Building2 } from "lucide-react";

export function AuthIllustration() {
  return (
    <div className="relative hidden h-full w-full overflow-hidden bg-[linear-gradient(160deg,var(--color-secondary),var(--color-primary))] lg:flex lg:flex-col lg:justify-between lg:p-12">
      {/* blurred floating orbs */}
      <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-accent/30 blur-3xl animate-float" />
      <div className="absolute bottom-10 -right-16 h-80 w-80 rounded-full bg-success/20 blur-3xl animate-float-delayed" />

      <div className="relative z-10">
        <div className="flex items-center gap-2 text-white">
          <Building2 className="h-7 w-7" />
          <span className="text-xl font-heading font-bold">EstateHub</span>
        </div>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center">
        <div className="relative w-full max-w-sm">
          <motion.div
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-6 left-2 flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-xl backdrop-blur"
          >
            <div className="rounded-lg bg-primary/10 p-2">
              <Home className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-secondary">3BHK Villa</p>
              <p className="text-xs text-text-muted">Kochi, Kerala</p>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.5,
            }}
            className="absolute -bottom-8 right-0 flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-xl backdrop-blur"
          >
            <div className="rounded-lg bg-success/10 p-2">
              <TrendingUp className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-sm font-semibold text-secondary">₹45L</p>
              <p className="text-xs text-text-muted">+12% this year</p>
            </div>
          </motion.div>

          <div className="mx-auto flex h-72 w-72 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
            <MapPin className="h-16 w-16 text-white/90" />
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-sm text-white">
        <h2 className="font-heading text-2xl font-bold leading-snug">
          Find, list, and manage properties — all in one place.
        </h2>
        <p className="mt-2 text-sm text-white/70">
          Join thousands of buyers, sellers, and agents already using EstateHub.
        </p>
      </div>
    </div>
  );
}
