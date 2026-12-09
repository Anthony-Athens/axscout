import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type DataTableColumn<Row> = {
  key: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  /** Right-align numeric columns so digits line up. */
  numeric?: boolean;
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
  className?: string;
};

const hiddenBelow = { sm: "hidden sm:block", md: "hidden md:block", lg: "hidden lg:block" };
const shownBelow = { sm: "sm:hidden", md: "md:hidden", lg: "lg:hidden" };

/**
 * Server-renderable table shell: header row (sticky when the table sits in a
 * height-limited scroll container), row hover, numeric alignment, and an
 * optional stacked-card layout for small screens.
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
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  "whitespace-nowrap border-b border-border px-4 py-3 font-semibold",
                  column.numeric && "text-right",
                  column.headerClassName
                )}
              >
                {column.header}
              </th>
            ))}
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
