import type { ReactNode } from "react";

import Card from "@/components/ui/Card";
import Stat, { type StatDelta } from "@/components/ui/Stat";
import { cn } from "@/lib/cn";
import { MISSING } from "@/lib/format";

export type PanelMetric = {
  label: string;
  value: ReactNode;
  unit?: string;
  /** League rank, e.g. "8th of 30". */
  rank?: string;
  delta?: StatDelta;
  helperText?: ReactNode;
};

const stripes = {
  offense: "bg-series-offense",
  pitching: "bg-series-pitching",
  neutral: "bg-fg-subtle",
};

function withUnit(value: ReactNode, unit?: string) {
  if (!unit || value === MISSING) return value;
  return (
    <>
      {value}
      <span className="ml-1 text-sm font-medium text-fg-subtle">{unit}</span>
    </>
  );
}

/** A grouped stat panel: one lead metric plus secondary metrics with ranks. */
export default function MetricPanel({
  title,
  description,
  tone,
  lead,
  metrics,
  className,
}: {
  title: string;
  description?: string;
  tone: keyof typeof stripes;
  lead: PanelMetric;
  metrics: PanelMetric[];
  className?: string;
}) {
  return (
    <Card as="section" padding="none" className={cn("flex flex-col overflow-hidden", className)} aria-label={title}>
      <div className={cn("h-1", stripes[tone])} aria-hidden="true" />
      <div className="p-4 sm:p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-fg-muted">{title}</h3>
        {description && <p className="mt-1 text-xs text-fg-subtle">{description}</p>}

        <Stat
          className="mt-4"
          size="lg"
          label={lead.label}
          value={withUnit(lead.value, lead.unit)}
          rank={lead.rank}
          delta={lead.delta}
          helperText={lead.helperText}
        />
      </div>

      {metrics.length > 0 && (
        <dl className="mt-auto grid grid-cols-2 border-t border-border">
          {metrics.map((metric, index) => (
            <div
              key={metric.label}
              className={cn(
                "min-w-0 border-border px-4 py-3 sm:px-5",
                index % 2 === 0 && "border-r",
                index >= 2 && "border-t"
              )}
            >
              <dt className="truncate text-xs text-fg-subtle">{metric.label}</dt>
              <dd className="mt-0.5 font-semibold tabular-nums text-fg">
                {withUnit(metric.value, metric.unit)}
              </dd>
              {(metric.rank || metric.delta) && (
                <dd className="mt-0.5 flex flex-wrap gap-x-2 text-xs tabular-nums">
                  {metric.delta && <DeltaText delta={metric.delta} />}
                  {metric.rank && <span className="text-fg-muted">{metric.rank}</span>}
                </dd>
              )}
              {metric.helperText && (
                <dd className="mt-0.5 text-xs text-fg-subtle">{metric.helperText}</dd>
              )}
            </div>
          ))}
        </dl>
      )}
    </Card>
  );
}

function DeltaText({ delta }: { delta: StatDelta }) {
  const { direction, higherIsBetter = true } = delta;
  const tone =
    direction === "flat"
      ? "text-fg-subtle"
      : (direction === "up") === higherIsBetter
        ? "text-positive"
        : "text-negative";
  return (
    <span className={tone}>
      <span aria-hidden="true">{direction === "up" ? "▲" : direction === "down" ? "▼" : "■"}</span>
      <span className="sr-only">{direction === "up" ? "Up" : direction === "down" ? "Down" : "Unchanged"}</span>{" "}
      {delta.label}
    </span>
  );
}
