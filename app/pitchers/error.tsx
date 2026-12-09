"use client";

import { useEffect } from "react";

import { buttonClasses } from "@/components/ui/Button";

export default function PitchersError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <div className="rounded-card border border-negative/30 bg-surface p-8 text-center"><h2 className="text-xl font-semibold text-fg">Pitcher intelligence could not be loaded</h2><p className="mt-2 text-sm text-fg-muted">Try the request again. If the schema is new, confirm the Phase 1A SQL has been applied.</p><button onClick={() => unstable_retry()} className={buttonClasses({ size: "sm", className: "mt-5" })}>Try again</button></div>;
}
