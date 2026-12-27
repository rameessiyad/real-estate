import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

const columns = {
  Discover: [
    { label: "Homes for sale", href: "/listings?type=buy" },
    { label: "Homes for rent", href: "/listings?type=rent" },
    { label: "All properties", href: "/listings" },
  ],
  "Property types": [
    { label: "Apartments", href: "/listings?property=APARTMENT" },
    { label: "Villas", href: "/listings?property=VILLA" },
    { label: "Land", href: "/listings?property=LAND" },
    { label: "Commercial", href: "/listings?property=COMMERCIAL" },
  ],
  Account: [
    { label: "Log in or sign up", href: "/login" },
    { label: "List your property", href: "/listings/create" },
    { label: "Your dashboard", href: "/dashboard" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-page py-14">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-6 text-text-muted">
              Property for sale and rent, with a direct line to the person who listed it.
            </p>
          </div>
          {Object.entries(columns).map(([heading, links]) => (
            <nav key={heading} aria-label={heading}>
              <p className="text-sm font-bold text-text">{heading}</p>
              <ul className="mt-4 space-y-3">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-text-muted hover:text-text">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-12 border-t border-border pt-6 text-xs text-text-muted">
          © {new Date().getFullYear()} Homely. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
