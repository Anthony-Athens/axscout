"use client";

import "./globals.css";

import ErrorState from "@/components/ui/ErrorState";

/** Replaces the root layout when the layout itself fails, so it brings its own html/body. */
export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg px-4 py-16 font-sans text-fg antialiased">
        <title>Something went wrong | AXScout</title>
        <ErrorState error={error} retry={unstable_retry} />
      </body>
    </html>
  );
}
