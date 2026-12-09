import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type ChartTooltipRow = {
  label: ReactNode;
  value: ReactNode;
  /** Swatch color (hex from lib/chart-theme). */
  color?: string;
  /** Draw the swatch as a dashed line (reference series). */
  dashed?: boolean;
};

/**
 * The one tooltip body every chart uses. Pass it to a Recharts
 * `<Tooltip content={...} />` render function.
 */
export default function ChartTooltip({
  title,
  rows,
  footer,
  className,
}: {
  title?: ReactNode;
  rows: ChartTooltipRow[];
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none max-w-64 rounded-lg bg-surface-raised px-3 py-2.5 text-xs shadow-popover",
        className
      )}
    >
      {title && <p className="font-semibold text-fg">{title}</p>}
      {rows.length > 0 && (
        <dl className={cn("grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1", Boolean(title) && "mt-1.5")}>
          {rows.map((row, index) => (
            <div key={index} className="contents">
              <dt className="flex items-center gap-1.5 text-fg-muted">
                {row.color && (
                  <span
                    aria-hidden="true"
                    className="inline-block w-3 shrink-0"
                    style={
                      row.dashed
                        ? { borderTop: `2px dashed ${row.color}` }
                        : { height: 8, borderRadius: 9999, background: row.color }
                    }
                  />
                )}
                {row.label}
              </dt>
              <dd className="text-right font-semibold tabular-nums text-fg">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {footer && <p className="mt-2 font-medium text-accent">{footer}</p>}
    </div>
  );
}
