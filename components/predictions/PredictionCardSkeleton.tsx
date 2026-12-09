import { Skeleton } from "@/components/ui/Skeleton";

/** Same footprint as PredictionCard so the grid doesn't jump when data arrives. */
export function PredictionCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col rounded-card border border-border bg-surface shadow-card">
      <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
        <div className="space-y-2">
          <Skeleton className="h-6 w-36 rounded-full" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <div className="space-y-4 px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-8" />
          <Skeleton className="h-8" />
        </div>
        <Skeleton className="h-14 rounded-lg" />
        <Skeleton className="h-3 rounded-full" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    </div>
  );
}
