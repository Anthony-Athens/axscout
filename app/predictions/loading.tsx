import { Skeleton, SkeletonHeader, SkeletonPage } from "@/components/ui/Skeleton";
import { PredictionCardSkeleton } from "@/components/predictions/PredictionCardSkeleton";

export default function PredictionsLoading() {
  return (
    <SkeletonPage label="predictions">
      <SkeletonHeader />
      <Skeleton className="h-9 w-full rounded-lg" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <PredictionCardSkeleton key={index} />
        ))}
      </div>
    </SkeletonPage>
  );
}
