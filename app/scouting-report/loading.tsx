import { Skeleton, SkeletonCard, SkeletonHeader, SkeletonPage } from "@/components/ui/Skeleton";

export default function ScoutingReportLoading() {
  return (
    <SkeletonPage label="scouting report">
      <SkeletonHeader />
      <Skeleton className="h-28 w-full rounded-card" />
      <div className="grid gap-4 lg:grid-cols-3">
        <SkeletonCard lines={5} />
        <SkeletonCard lines={5} />
        <SkeletonCard lines={5} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={4} />
      </div>
    </SkeletonPage>
  );
}
