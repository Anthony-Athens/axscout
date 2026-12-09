import { Skeleton, SkeletonCard, SkeletonHeader, SkeletonPage, SkeletonTable } from "@/components/ui/Skeleton";

export default function MatchupsLoading() {
  return (
    <SkeletonPage label="matchups">
      <SkeletonHeader />
      <Skeleton className="h-24 w-full rounded-card" />
      <Skeleton className="h-36 w-full rounded-card" />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <SkeletonCard lines={5} />
        <SkeletonTable rows={6} columns={5} />
      </div>
    </SkeletonPage>
  );
}
