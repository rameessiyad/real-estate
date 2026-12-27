import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PROPERTY_TYPE_OPTIONS } from "@/lib/constants/listings";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function Categories() {
  return (
    <section className="container-page py-16 sm:py-20">
      <SectionHeading eyebrow="Browse by type" title="What are you looking for?" />
      <Reveal className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {PROPERTY_TYPE_OPTIONS.map(({ value, label, description, icon: Icon }) => (
          <Link
            key={value}
            href={`/listings?property=${value}`}
            className="card group p-4 transition-colors hover:border-primary sm:p-5"
          >
            <span className="flex items-center justify-between">
              <Icon aria-hidden className="h-7 w-7 text-primary" strokeWidth={1.5} />
              <ArrowUpRight aria-hidden className="h-4 w-4 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
            <span className="mt-6 block font-semibold text-text">{label}</span>
            <span className="mt-1 block text-sm text-text-muted">{description}</span>
          </Link>
        ))}
      </Reveal>
    </section>
  );
}
