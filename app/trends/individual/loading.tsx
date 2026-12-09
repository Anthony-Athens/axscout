import { Skeleton, SkeletonCard, SkeletonHeader, SkeletonPage } from "@/components/ui/Skeleton";

export default function PlayerTrendsLoading() {
  return (
    <SkeletonPage label="player trends">
      <SkeletonHeader />
      <SkeletonCard lines={2} />
      <div className="grid gap-4 lg:grid-cols-2">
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
