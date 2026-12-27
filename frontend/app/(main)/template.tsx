"use client";

import { motion } from "framer-motion";

/** Page transition. Opacity only, so sticky/fixed descendants keep working. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
      {children}
    </motion.div>
  );
}
