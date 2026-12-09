import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type SectionCardProps = {
  title?: string;
  description?: string;
  /** Optional right-aligned header content (links, toggles). */
  action?: ReactNode;
  children: ReactNode;
  responsive?: boolean;
  className?: string;
};

export default function SectionCard({
  title,
  description,
  action,
  children,
  responsive = false,
  className,
}: SectionCardProps) {
  return (
    <section
      className={cn(
        responsive ? "p-4 sm:p-6" : "p-5 sm:p-6",
        "w-full min-w-0 rounded-card border border-border bg-surface shadow-card",
        className
      )}
    >
      {(title || description || action) && (
        <div className={cn("flex flex-wrap items-start justify-between gap-3", responsive ? "mb-4 sm:mb-5" : "mb-5")}>
          <div className="min-w-0">
            {title && (
              <h2 className={cn(responsive ? "text-lg sm:text-xl" : "text-lg sm:text-xl", "font-semibold tracking-tight text-fg")}>
                {title}
              </h2>
            )}
            {description && <p className="mt-1 text-sm leading-6 text-fg-muted">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      {children}
    </section>
  );
}
