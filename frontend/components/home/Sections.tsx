import Image from "next/image";
import { Camera, Heart, MessageSquare, SlidersHorizontal } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

const steps = [
  { title: "Search", text: "Filter by city, property type, budget and number of bedrooms." },
  { title: "Compare", text: "Look through photos, specifications and features, and save the ones you like." },
  { title: "Get in touch", text: "Send the owner a message from the listing page and arrange a visit." },
];

const reasons = [
  { icon: MessageSquare, title: "Direct contact", text: "Your enquiry goes to the account that posted the property." },
  { icon: SlidersHorizontal, title: "Focused search", text: "Narrow results to what fits, then sort by price, area or date." },
  { icon: Heart, title: "Keep a shortlist", text: "Save properties to your wishlist while you decide." },
  { icon: Camera, title: "Simple listing", text: "Three steps to publish: type, details and photos." },
];

export function HowItWorks() {
  return (
    <section className="container-page py-16 sm:py-20">
      <SectionHeading eyebrow="How it works" title="From search to site visit" />
      <ol className="mt-10 grid gap-8 md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title}>
            <Reveal delay={i * 0.08} className="border-t-2 border-text pt-5">
              <span className="font-heading text-4xl font-semibold text-accent">0{i + 1}</span>
              <h3 className="mt-3 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 leading-7 text-text-muted">{step.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function WhyHomely() {
  return (
    <section className="bg-ink py-16 text-white sm:py-20">
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e7c58c]">Why Homely</p>
          <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            A calmer way to look for property
          </h2>
          <p className="mt-4 leading-7 text-white/70">
            Always view a property and confirm ownership documents before paying anything.
          </p>
        </div>
        <Reveal className="grid gap-px overflow-hidden rounded-lg bg-white/15 sm:grid-cols-2">
          {reasons.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-ink p-6">
              <Icon aria-hidden className="h-6 w-6 text-[#e7c58c]" strokeWidth={1.5} />
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/70">{text}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export function CallToAction() {
  return (
    <section className="container-page py-16 sm:py-20">
      <Reveal className="card grid overflow-hidden md:grid-cols-2">
        <div className="relative min-h-56">
          <Image src="/images/hero-property.png" alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover object-left" />
        </div>
        <div className="p-8 sm:p-12">
          <h2 className="font-heading text-3xl font-semibold tracking-tight">Have a property to sell or rent out?</h2>
          <p className="mt-3 leading-7 text-text-muted">
            Add the details and a few photos, and publish when you are ready.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/listings/create" size="lg">List your property</ButtonLink>
            <ButtonLink href="/listings" variant="outline" size="lg">Browse first</ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
