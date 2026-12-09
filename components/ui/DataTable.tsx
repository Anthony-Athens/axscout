import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type SortDirection = "asc" | "desc";

export type DataTableColumn<Row> = {
  key: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  /** Right-align numeric columns so digits line up. */
  numeric?: boolean;
  /** Makes the header a sort link (requires `sortHref` on the table). */
  sortKey?: string;
  /** Direction used the first time this column is sorted. Defaults to desc for numeric columns. */
  defaultSortDirection?: SortDirection;
  className?: string;
  headerClassName?: string;
};

type DataTableProps<Row> = {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string | number;
  /** Optional card layout used below the `mobileBreakpoint`. */
  mobileCard?: (row: Row) => ReactNode;
  mobileBreakpoint?: "sm" | "md" | "lg";
  /** Minimum table width before it scrolls horizontally, e.g. "760px". */
  minWidth?: string;
  caption?: string;
  /** Render without its own border/background (when already inside a Card). */
  bare?: boolean;
  /** Current sort, for `aria-sort` and the header arrow. */
  sort?: { key: string; direction: SortDirection };
  /** Builds the URL for sorting by a column. Sorting stays server-side and linkable. */
  sortHref?: (key: string, direction: SortDirection) => string;
  className?: string;
};

const hiddenBelow = { sm: "hidden sm:block", md: "hidden md:block", lg: "hidden lg:block" };
const shownBelow = { sm: "sm:hidden", md: "md:hidden", lg: "lg:hidden" };

function SortHeader<Row>({
  column,
  sort,
  sortHref,
}: {
  column: DataTableColumn<Row> & { sortKey: string };
  sort?: { key: string; direction: SortDirection };
  sortHref: (key: string, direction: SortDirection) => string;
}) {
  const active = sort?.key === column.sortKey;
  const initial = column.defaultSortDirection ?? (column.numeric ? "desc" : "asc");
  const next: SortDirection = active ? (sort.direction === "asc" ? "desc" : "asc") : initial;
  return (
    <Link
      href={sortHref(column.sortKey, next)}
      scroll={false}
      className={cn(
        "group inline-flex items-center gap-1 rounded-sm uppercase transition-colors duration-150 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        active ? "text-fg" : "text-fg-subtle",
        column.numeric && "flex-row-reverse"
      )}
    >
      {column.header}
      <span
        aria-hidden="true"
        className={cn("text-[10px]", active ? "text-accent" : "text-fg-subtle/0 group-hover:text-fg-subtle")}
      >
        {active ? (sort.direction === "asc" ? "▲" : "▼") : "▼"}
      </span>
      <span className="sr-only">
        {active ? `, sorted ${sort.direction === "asc" ? "ascending" : "descending"}. ` : ". "}
        Sort {next === "asc" ? "ascending" : "descending"}
      </span>
    </Link>
  );
}

/**
 * Server-renderable table shell: header row (sticky when the table sits in a
 * height-limited scroll container), optional link-based sortable headers with
 * `aria-sort`, row hover, numeric alignment, and an optional stacked-card
 * layout for small screens.
 */
export default function DataTable<Row>({
  columns,
  rows,
  rowKey,
  mobileCard,
  mobileBreakpoint = "md",
  minWidth,
  caption,
  bare = false,
  sort,
  sortHref,
  className,
}: DataTableProps<Row>) {
  const table = (
    <div
      className={cn(
        "overflow-x-auto",
        !bare && "rounded-card border border-border bg-surface shadow-card",
        mobileCard && hiddenBelow[mobileBreakpoint]
      )}
    >
      <table className="w-full border-collapse text-left text-sm" style={minWidth ? { minWidth } : undefined}>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="sticky top-0 z-10 bg-surface-raised text-xs uppercase tracking-wide text-fg-subtle">
          <tr>
            {columns.map((column) => {
              const sortable = Boolean(column.sortKey && sortHref);
              const active = sortable && sort?.key === column.sortKey;
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    sortable
                      ? active
                        ? sort!.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                      : undefined
                  }
                  className={cn(
                    "whitespace-nowrap border-b border-border px-4 py-3 font-semibold",
                    column.numeric && "text-right",
                    column.headerClassName
                  )}
                >
                  {sortable ? (
                    <SortHeader
                      column={column as DataTableColumn<Row> & { sortKey: string }}
                      sort={sort}
                      sortHref={sortHref!}
                    />
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="transition-colors duration-150 hover:bg-surface-raised/60">
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn(
                    "px-4 py-3 text-fg-muted",
                    column.numeric && "text-right tabular-nums",
                    column.className
                  )}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  if (!mobileCard) {
    return <div className={className}>{table}</div>;
  }

  return (
    <div className={className}>
      <ul className={cn("space-y-3", shownBelow[mobileBreakpoint])}>
        {rows.map((row) => (
          <li key={rowKey(row)}>{mobileCard(row)}</li>
        ))}
      </ul>
      {table}
    </div>
  );
}
