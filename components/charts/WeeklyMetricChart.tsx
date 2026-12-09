"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import ChartTooltip from "@/components/charts/ChartTooltip";
import { cn } from "@/lib/cn";
import {
  SERIES_COLORS,
  axisProps,
  chartTheme,
  gridProps,
  referenceLineProps,
  tooltipCursor,
  type SeriesKind,
} from "@/lib/chart-theme";

export type WeeklyMetricPoint = {
  week_start_date: string;
  value: number | null;
  /** League average for the same week (dashed reference line). */
  league?: number | null;
};

export type ValueFormat = "decimal1" | "decimal2" | "decimal3" | "integer" | "rate3";

type WeeklyMetricChartProps = {
  title: string;
  data: WeeklyMetricPoint[];
  /** Offense and pitching each have one fixed series color. */
  series: SeriesKind;
  valueFormat?: ValueFormat;
  /** Unit shown after the headline value, e.g. "mph". */
  unit?: string;
  /** False for metrics where lower is better (ERA, WHIP, walks...). */
  higherIsBetter?: boolean;
  emptyLabel?: string;
};

export function formatMetric(value: number, format: ValueFormat) {
  switch (format) {
    case "integer":
      return Math.round(value).toLocaleString("en-US");
    case "decimal1":
      return value.toFixed(1);
    case "decimal3":
      return value.toFixed(3);
    case "rate3":
      // Baseball rate stats drop the leading zero (.312).
      return value.toFixed(3).replace(/^(-?)0\./, "$1.");
    default:
      return value.toFixed(2);
  }
}

function formatWeek(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function deltaTone(delta: number, higherIsBetter: boolean) {
  if (Math.abs(delta) < 1e-9) return "text-fg-subtle";
  return delta > 0 === higherIsBetter ? "text-positive" : "text-negative";
}

export default function WeeklyMetricChart({
  title,
  data,
  series,
  valueFormat = "decimal2",
  unit,
  higherIsBetter = true,
  emptyLabel = "No weekly data",
}: WeeklyMetricChartProps) {
  const color = SERIES_COLORS[series];
  const points = data.filter((point): point is WeeklyMetricPoint & { value: number } => point.value !== null);
  const hasLeague = data.some((point) => point.league !== null && point.league !== undefined);

  if (!points.length) {
    return (
      <div className="flex min-h-64 flex-col rounded-card border border-border bg-surface p-4 shadow-card sm:p-5">
        <h3 className="text-sm font-semibold text-fg">{title}</h3>
        <div className="flex flex-1 items-center justify-center text-sm text-fg-subtle">{emptyLabel}</div>
      </div>
    );
  }

  const latest = points[points.length - 1];
  const previous = points.length > 1 ? points[points.length - 2] : null;
  const delta = previous ? latest.value - previous.value : null;
  const format = (value: number) => formatMetric(value, valueFormat);

  return (
    <figure className="rounded-card border border-border bg-surface p-4 shadow-card sm:p-5">
      <figcaption className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-fg">
            <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
            {title}
          </h3>
          <p className="mt-1 text-xs text-fg-subtle">Week of {formatWeek(latest.week_start_date)}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-2xl font-bold tabular-nums tracking-tight text-fg">
            {format(latest.value)}
            {unit && <span className="ml-1 text-xs font-medium text-fg-subtle">{unit}</span>}
          </p>
          <p className="mt-0.5 flex items-center justify-end gap-2 text-xs font-medium tabular-nums">
            {delta !== null && (
              <span className={deltaTone(delta, higherIsBetter)}>
                <span aria-hidden="true">{delta > 0 ? "▲" : delta < 0 ? "▼" : "■"}</span>
                <span className="sr-only">{delta > 0 ? "Up" : delta < 0 ? "Down" : "Unchanged"}</span>{" "}
                {format(Math.abs(delta))}
                <span className="sr-only"> vs previous week</span>
              </span>
            )}
            {latest.league !== null && latest.league !== undefined && (
              <span className="text-fg-subtle">Lg {format(latest.league)}</span>
            )}
          </p>
        </div>
      </figcaption>

      <div className="mt-3 h-44 sm:h-48" role="img" aria-label={`${title} by week, latest ${format(latest.value)}`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid {...gridProps} vertical={false} />
            <XAxis
              dataKey="week_start_date"
              {...axisProps}
              tickFormatter={formatWeek}
              minTickGap={24}
              tickMargin={8}
            />
            <YAxis
              {...axisProps}
              axisLine={false}
              width={44}
              domain={["auto", "auto"]}
              tickCount={4}
              tickFormatter={(value: number) => format(value)}
            />
            <Tooltip
              cursor={tooltipCursor}
              trigger="hover"
              content={({ active, payload }) => {
                const point = payload?.[0]?.payload as WeeklyMetricPoint | undefined;
                if (!active || !point) return null;
                return (
                  <ChartTooltip
                    title={`Week of ${formatWeek(point.week_start_date)}`}
                    rows={[
                      {
                        label: title,
                        value: point.value === null ? "--" : format(point.value),
                        color,
                      },
                      ...(point.league !== null && point.league !== undefined
                        ? [{ label: "League avg", value: format(point.league), color: SERIES_COLORS.reference, dashed: true }]
                        : []),
                    ]}
                  />
                );
              }}
            />
            {hasLeague && (
              <Line
                type="monotone"
                dataKey="league"
                {...referenceLineProps}
                dot={false}
                activeDot={false}
                connectNulls
                isAnimationActive={false}
              />
            )}
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2.5}
              dot={{ r: 3, fill: color, stroke: chartTheme.surface, strokeWidth: 2 }}
              activeDot={{ r: 7, fill: color, stroke: chartTheme.surface, strokeWidth: 3 }}
              connectNulls
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {hasLeague && (
        <p className={cn("mt-2 flex items-center gap-1.5 text-xs text-fg-subtle")}>
          <span aria-hidden="true" className="inline-block w-4 border-t-2 border-dashed border-fg-subtle" />
          League average
        </p>
      )}
    </figure>
  );
}
