import { Skeleton, SkeletonCard, SkeletonHeader, SkeletonPage, SkeletonTable } from "@/components/ui/Skeleton";

export default function DashboardLoading() {
  return (
    <SkeletonPage label="dashboard">
      <SkeletonHeader />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="rounded-card border border-border bg-surface p-4 shadow-card">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-3 h-7 w-16" />
          </div>
        ))}
      </div>
      <div className="flex gap-3 overflow-hidden md:grid md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <SkeletonCard key={index} lines={2} className="w-64 shrink-0 md:w-auto" />
        ))}
      </div>
      <SkeletonTable rows={10} columns={6} />
    </SkeletonPage>
  );
}
