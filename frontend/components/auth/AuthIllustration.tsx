import Image from "next/image";

export function AuthIllustration() {
  return (
    <aside aria-label="About Homely" className="relative hidden overflow-hidden bg-ink lg:block">
      <Image src="/images/hero-property.jpg" alt="" fill sizes="50vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-12 text-white">
        <p className="max-w-md font-heading text-4xl font-semibold leading-tight">
          Your next address starts here.
        </p>
        <p className="mt-3 max-w-sm text-white/80">
          Save properties, message owners and publish your own listings.
        </p>
      </div>
    </aside>
  );
}
