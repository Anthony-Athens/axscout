"use client";

import ErrorState from "@/components/ui/ErrorState";

export default function PitchersError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <div className="py-10">
      <ErrorState
        error={error}
        retry={unstable_retry}
        title="Pitcher intelligence could not be loaded"
        description="Try the request again. If the schema is new, confirm the pitcher archetype SQL has been applied."
      />
    </div>
  );
}
