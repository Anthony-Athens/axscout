import { cn } from "@/lib/cn";

/**
 * Loading placeholders. They pulse with opacity only (no layout shift), and
 * the global reduced-motion rule stops the pulse. Wrap a page's skeleton in
 * `SkeletonPage` so screen readers hear a single "Loading…" status.
 */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-md bg-surface-raised", className)} />;
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("space-y-2", className)}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className={cn("h-3.5", index === lines - 1 ? "w-2/3" : "w-full")} />
      ))}
    </div>
  );
}

export function SkeletonCard({ className, lines = 3 }: { className?: string; lines?: number }) {
  return (
    <div aria-hidden="true" className={cn("rounded-card border border-border bg-surface p-5 shadow-card", className)}>
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-3 h-6 w-1/2" />
      <SkeletonText lines={lines} className="mt-5" />
    </div>
  );
}

export function SkeletonTable({ rows = 8, columns = 6, className }: { rows?: number; columns?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("overflow-hidden rounded-card border border-border bg-surface shadow-card", className)}>
      <div className="flex gap-4 border-b border-border bg-surface-raised px-4 py-3">
        {Array.from({ length: columns }, (_, index) => (
          <Skeleton key={index} className={cn("h-3 flex-1 bg-border", index === 0 && "flex-[2]")} />
        ))}
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: rows }, (_, row) => (
          <div key={row} className="flex gap-4 px-4 py-3.5">
            {Array.from({ length: columns }, (_, index) => (
              <Skeleton key={index} className={cn("h-3.5 flex-1", index === 0 && "flex-[2]")} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Page heading placeholder matching PageHeader's rhythm. */
export function SkeletonHeader({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("mb-5 max-w-3xl sm:mb-8", className)}>
      <Skeleton className="h-3 w-28" />
      <Skeleton className="mt-3 h-9 w-3/4 sm:h-11" />
      <Skeleton className="mt-4 h-4 w-full max-w-xl" />
      <Skeleton className="mt-2 h-4 w-2/3 max-w-md" />
    </div>
  );
}

export function SkeletonPage({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cn("min-w-0 space-y-6 sm:space-y-8", className)}>
      <span className="sr-only">Loading {label}…</span>
      {children}
    </div>
  );
}
