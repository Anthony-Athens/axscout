import { Skeleton, SkeletonHeader, SkeletonPage, SkeletonText } from "@/components/ui/Skeleton";

export default function BlogLoading() {
  return (
    <SkeletonPage label="articles">
      <SkeletonHeader />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
            <Skeleton className="aspect-[16/9] w-full rounded-none" />
            <div className="p-6">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="mt-4 h-6 w-4/5" />
              <SkeletonText lines={3} className="mt-4" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonPage>
  );
}
