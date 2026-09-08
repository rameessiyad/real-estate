import Link from "next/link";
import { Home, Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram, FaXTwitter } from "react-icons/fa6";

const footerLinks = {
  Explore: [
    { label: "Buy a home", href: "/listings?type=buy" },
    { label: "Rent a home", href: "/listings?type=rent" },
    { label: "Sell your property", href: "/sell" },
    { label: "Find agents", href: "/agents" },
  ],
  Company: [
    { label: "About us", href: "/about" },
    { label: "Careers", href: "/careers" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ],
  Legal: [
    { label: "Terms of service", href: "/terms" },
    { label: "Privacy policy", href: "/privacy" },
    { label: "Cookie policy", href: "/cookies" },
  ],
};

const socials = [
  { icon: FaFacebookF, href: "#", label: "Facebook" },
  { icon: FaInstagram, href: "#", label: "Instagram" },
  { icon: FaXTwitter, href: "#", label: "Twitter / X" },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface px-6 pt-16 pb-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:grid-cols-5">
          {/* Brand column */}
          <div className="col-span-2 lg:col-span-2">
            <Link
              href="/"
              className="flex items-center gap-2 font-heading text-lg font-extrabold text-text"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[linear-gradient(135deg,var(--color-primary),var(--color-accent))] text-white">
                <Home className="h-4 w-4" />
              </span>
              Homely
            </Link>

            <p className="mt-4 max-w-xs text-sm text-text-muted">
              Browse, compare, and connect with property owners directly — no
              middlemen, no hidden fees.
            </p>

            <div className="mt-5 flex flex-col gap-2 text-sm text-text-muted">
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0" />
                Kochi, Kerala, India
              </span>

              <span className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0" />
                support@homely.app
              </span>

              <span className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0" />
                +91 98765 43210
              </span>
            </div>

            <div className="mt-5 flex items-center gap-3">
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-muted transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <p className="text-sm font-semibold text-text">{heading}</p>

              <ul className="mt-4 flex flex-col gap-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-text-muted transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
          <p className="text-xs text-text-muted">
            © {new Date().getFullYear()} Homely. All rights reserved.
          </p>

          <p className="text-xs text-text-muted">Made with ❤️ in Kerala</p>
        </div>
      </div>
    </footer>
  );
}
