"use client";

import ErrorState from "@/components/ui/ErrorState";

export default function RootError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <div className="py-10 sm:py-16">
      <ErrorState error={error} retry={unstable_retry} />
    </div>
  );
}
