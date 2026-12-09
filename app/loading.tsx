import { SkeletonCard, SkeletonHeader, SkeletonPage } from "@/components/ui/Skeleton";

/** Fallback for every route without its own loading state. */
export default function Loading() {
  return (
    <SkeletonPage label="page">
      <SkeletonHeader />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard className="hidden xl:block" />
      </div>
    </SkeletonPage>
  );
}
