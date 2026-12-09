import { Skeleton, SkeletonHeader, SkeletonPage, SkeletonTable } from "@/components/ui/Skeleton";

export default function PitchersLoading() {
  return (
    <SkeletonPage label="pitcher intelligence">
      <SkeletonHeader />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-16 rounded-card sm:h-28" />
        ))}
      </div>
      <Skeleton className="h-10 w-full rounded-lg" />
      <Skeleton className="hidden h-20 w-full rounded-card lg:block" />
      <SkeletonTable rows={10} columns={8} />
    </SkeletonPage>
  );
}
