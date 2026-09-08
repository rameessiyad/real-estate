"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const stats = [
  { label: "Active listings", value: "12,400+" },
  { label: "Verified agents", value: "850+" },
  { label: "Cities covered", value: "200+" },
  { label: "Happy customers", value: "30,000+" },
];

export function AnimatedStats() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      ref={ref}
      className="border-y border-border bg-surface px-6 py-14 lg:px-12"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 sm:grid-cols-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="text-center"
          >
            <p className="font-heading text-3xl font-extrabold text-primary sm:text-4xl">
              {stat.value}
            </p>
            <p className="mt-1 text-sm text-text-muted">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
