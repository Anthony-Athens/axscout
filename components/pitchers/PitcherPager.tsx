import Link from "next/link";

import { buttonClasses } from "@/components/ui/Button";
import { explorerHref, type PitcherExplorerSearch } from "@/lib/pitcher-explorer";

/** Previous / next links for the pitcher explorer; plain links, so it works without JS. */
export default function PitcherPager({
  filters,
  page,
  pageCount,
}: {
  filters: PitcherExplorerSearch;
  page: number;
  pageCount: number;
}) {
  if (pageCount <= 1) return null;
  const disabled = "pointer-events-none opacity-40";

  return (
    <nav aria-label="Pitcher pages" className="flex items-center justify-between gap-3">
      <Link
        href={explorerHref(filters, { page: String(page - 1) })}
        aria-disabled={page <= 1}
        tabIndex={page <= 1 ? -1 : undefined}
        className={buttonClasses({ variant: "secondary", size: "sm", className: page <= 1 ? disabled : undefined })}
      >
        ← Previous
      </Link>
      <p className="text-sm tabular-nums text-fg-muted">
        Page {page.toLocaleString()} of {pageCount.toLocaleString()}
      </p>
      <Link
        href={explorerHref(filters, { page: String(page + 1) })}
        aria-disabled={page >= pageCount}
        tabIndex={page >= pageCount ? -1 : undefined}
        className={buttonClasses({ variant: "secondary", size: "sm", className: page >= pageCount ? disabled : undefined })}
      >
        Next →
      </Link>
    </nav>
  );
}
