import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2 font-heading text-xl font-semibold text-text", className)}>
      <svg aria-hidden viewBox="0 0 24 24" className="h-7 w-7" fill="none">
        <rect width="24" height="24" rx="5" fill="#1f4d3a" />
        <path d="M6 11.5 12 6.5l6 5V18h-4v-4h-4v4H6z" fill="#f7f6f2" />
      </svg>
      Homely
    </Link>
  );
}
