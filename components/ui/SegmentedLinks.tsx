import Link from "next/link";

import { cn } from "@/lib/cn";

type Segment = { label: string; href: string; active: boolean };

/** A link-based segmented control (server-rendered view toggles). */
export default function SegmentedLinks({
  segments,
  label,
  className,
}: {
  segments: Segment[];
  label: string;
  className?: string;
}) {
  return (
    <nav
      aria-label={label}
      className={cn("inline-flex rounded-lg border border-border bg-surface p-0.5 text-sm", className)}
    >
      {segments.map((segment) => (
        <Link
          key={segment.href}
          href={segment.href}
          scroll={false}
          aria-current={segment.active ? "page" : undefined}
          className={cn(
            "rounded-md px-3 py-1.5 font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
            segment.active
              ? "bg-surface-raised text-fg shadow-card"
              : "text-fg-muted hover:text-fg"
          )}
        >
          {segment.label}
        </Link>
      ))}
    </nav>
  );
}
