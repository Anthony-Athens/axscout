import Link from "next/link";

import AxMark from "@/components/brand/AxMark";

const footerLinks = [
  { label: "Contact", href: "/contact" },
  { label: "Blog", href: "/blog" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Disclaimer", href: "/disclaimer" },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface/40 px-4 py-8 text-sm text-fg-muted sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-3">
          <AxMark className="h-6 w-6" />
          <p>
            &copy; {new Date().getFullYear()} AXScout.{" "}
            <span className="text-fg-subtle">Baseball intelligence powered by data.</span>
          </p>
        </div>
        <nav aria-label="Legal and support" className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-sm transition-colors duration-150 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
