import { Skeleton, SkeletonCard, SkeletonHeader, SkeletonPage } from "@/components/ui/Skeleton";

export default function TeamTrendsLoading() {
  return (
    <SkeletonPage label="team trends">
      <SkeletonHeader />
      <Skeleton className="h-12 w-full rounded-card" />
      <div className="grid gap-4 lg:grid-cols-3">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={4} />
        <SkeletonCard lines={4} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-64 rounded-card" />
        <Skeleton className="h-64 rounded-card" />
      </div>
    </SkeletonPage>
  );
}
