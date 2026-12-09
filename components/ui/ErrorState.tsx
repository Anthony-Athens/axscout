"use client";

import Link from "next/link";
import { useEffect } from "react";

import AxMark from "@/components/brand/AxMark";
import Button, { buttonClasses } from "@/components/ui/Button";

/**
 * Body of every route-level error boundary: logs the error, offers a retry
 * (Next 16 `unstable_retry` re-fetches the segment), and a way home.
 */
export default function ErrorState({
  error,
  retry,
  title = "Something went wrong",
  description = "This page hit an unexpected error while loading data. It’s usually temporary, so try again.",
}: {
  error: Error & { digest?: string };
  retry: () => void;
  title?: string;
  description?: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section
      role="alert"
      className="mx-auto max-w-xl rounded-card border border-negative/30 bg-surface px-6 py-10 text-center shadow-card sm:px-10"
    >
      <AxMark className="mx-auto h-12 w-12 opacity-70" />
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-negative">Error</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-fg sm:text-3xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-fg-muted">{description}</p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Button onClick={() => retry()}>Try again</Button>
        <Link href="/" className={buttonClasses({ variant: "secondary" })}>
          Go home
        </Link>
      </div>
      {error.digest && (
        <p className="mt-6 font-mono text-xs text-fg-subtle">Reference: {error.digest}</p>
      )}
    </section>
  );
}
