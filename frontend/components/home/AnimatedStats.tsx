"use client";

import { motion, useInView } from "framer-motion";
import { Building2, Users, MapPinned, Heart } from "lucide-react";
import { useRef } from "react";

const stats = [
  {
    label: "Active listings",
    value: "12,400+",
    icon: Building2,
  },
  {
    label: "Verified agents",
    value: "850+",
    icon: Users,
  },
  {
    label: "Cities covered",
    value: "200+",
    icon: MapPinned,
  },
  {
    label: "Happy customers",
    value: "30,000+",
    icon: Heart,
  },
];

export function AnimatedStats() {
  const ref = useRef(null);

  const inView = useInView(ref, {
    once: true,
    margin: "-100px",
  });

  return (
    <section
      ref={ref}
      className="relative border-y border-border bg-surface px-6 py-16 lg:px-12"
    >
      <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-1/2 -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <motion.div
                key={stat.label}
                initial={{
                  opacity: 0,
                  y: 40,
                  scale: 0.95,
                }}
                animate={
                  inView
                    ? {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      }
                    : {}
                }
                transition={{
                  duration: 0.6,
                  delay: index * 0.12,
                }}
                whileHover={{
                  y: -6,
                }}
                className="group rounded-2xl border border-border bg-bg p-5 text-center shadow-sm transition-shadow hover:shadow-xl sm:p-7"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <Icon className="h-5 w-5 text-primary" />
                </div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={inView ? { opacity: 1 } : {}}
                  transition={{
                    delay: 0.3 + index * 0.12,
                  }}
                  className="mt-4 font-heading text-3xl font-extrabold text-text sm:text-4xl"
                >
                  {stat.value}
                </motion.p>

                <p className="mt-1 text-sm text-text-muted">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
