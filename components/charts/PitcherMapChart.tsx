"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

import ChartTooltip from "@/components/charts/ChartTooltip";
import { cn } from "@/lib/cn";
import {
  CHART_SERIES as COLORS,
  TOUCH_TARGET_RADIUS,
  axisProps,
  chartTheme,
  gridProps,
  tooltipCursor,
} from "@/lib/chart-theme";
import type { PitcherMapPoint } from "@/lib/data/pitchers";

type PitcherMapChartProps = { points: PitcherMapPoint[] };
type DotProps = { cx?: number; cy?: number; fill?: string; payload?: PitcherMapPoint };

const pct = (value: number | null) => (value === null ? "—" : `${(value * 100).toFixed(1)}%`);

export default function PitcherMapChart({ points }: PitcherMapChartProps) {
  const router = useRouter();
  const [focusedGroup, setFocusedGroup] = useState<string | null>(null);
  const [pinnedGroup, setPinnedGroup] = useState<string | null>(null);
  const highlighted = focusedGroup ?? pinnedGroup;

  const groups = new Map<string, PitcherMapPoint[]>();
  for (const point of points) {
    const key = point.archetypeName ?? "Unassigned";
    groups.set(key, [...(groups.get(key) ?? []), point]);
  }
  const entries = [...groups.entries()].map(([name, data], index) => ({
    name,
    data,
    color: COLORS[index % COLORS.length],
  }));

  function renderDot(groupName: string, props: DotProps) {
    const dimmed = highlighted !== null && highlighted !== groupName;
    if (props.cx === undefined || props.cy === undefined || !props.payload) return <g />;
    const point = props.payload;
    const open = () => router.push(`/pitchers/${point.mlbPlayerId}`);
    return (
      <g
        className="cursor-pointer outline-none [&:focus-visible>circle:last-child]:stroke-accent"
        tabIndex={dimmed ? -1 : 0}
        role="link"
        aria-label={`View ${point.fullName}`}
        onClick={open}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            open();
          }
        }}
        style={{ opacity: dimmed ? 0.12 : 1, transition: "opacity 150ms" }}
      >
        {/* Invisible, finger-sized hit area. */}
        <circle cx={props.cx} cy={props.cy} r={TOUCH_TARGET_RADIUS} fill="transparent" />
        <circle
          cx={props.cx}
          cy={props.cy}
          r={highlighted === groupName ? 7 : 6}
          fill={props.fill}
          stroke={chartTheme.surface}
          strokeWidth={2}
        />
      </g>
    );
  }

  return (
    <div className="w-full">
      <ul className="mb-3 flex flex-wrap gap-1.5" aria-label="Archetypes (hover or tap to highlight)">
        {entries.map((entry) => {
          const active = highlighted === entry.name;
          const dimmed = highlighted !== null && !active;
          return (
            <li key={entry.name}>
              <button
                type="button"
                aria-pressed={pinnedGroup === entry.name}
                onMouseEnter={() => setFocusedGroup(entry.name)}
                onMouseLeave={() => setFocusedGroup(null)}
                onFocus={() => setFocusedGroup(entry.name)}
                onBlur={() => setFocusedGroup(null)}
                onClick={() => setPinnedGroup((current) => (current === entry.name ? null : entry.name))}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-[color,background-color,border-color,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  active
                    ? "border-border-strong bg-surface-raised text-fg"
                    : "border-border text-fg-muted hover:text-fg",
                  dimmed && "opacity-50"
                )}
              >
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: entry.color }} />
                {entry.name}
                <span className="tabular-nums text-fg-subtle">{entry.data.length}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="h-[460px] w-full sm:h-[560px]" role="img" aria-label="Pitcher similarity map">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 12, right: 16, bottom: 28, left: 4 }}>
            <CartesianGrid {...gridProps} />
            <XAxis
              type="number"
              dataKey="mapX"
              name="Similarity X"
              {...axisProps}
              label={{ value: "Model similarity X", position: "insideBottom", offset: -18, fill: chartTheme.axis, fontSize: 12 }}
            />
            <YAxis
              type="number"
              dataKey="mapY"
              name="Similarity Y"
              {...axisProps}
              label={{ value: "Model similarity Y", angle: -90, position: "insideLeft", fill: chartTheme.axis, fontSize: 12 }}
            />
            <ZAxis range={[70, 70]} />
            <Tooltip
              cursor={tooltipCursor}
              content={({ active, payload }) => {
                const point = payload?.[0]?.payload as PitcherMapPoint | undefined;
                if (!active || !point) return null;
                const color = entries.find((entry) => entry.name === (point.archetypeName ?? "Unassigned"))?.color;
                return (
                  <ChartTooltip
                    title={point.fullName}
                    rows={[
                      { label: "Archetype", value: point.archetypeName ?? "Unassigned", color },
                      { label: "Primary pitch", value: point.primaryPitchType ?? "—" },
                      {
                        label: "Fastball",
                        value: point.fastballVelocity === null ? "—" : `${point.fastballVelocity.toFixed(1)} mph`,
                      },
                      { label: "Whiff rate", value: pct(point.overallWhiffRate) },
                      { label: "Confidence", value: pct(point.archetypeProbability) },
                    ]}
                    footer="Tap or click to view profile"
                  />
                );
              }}
            />
            {entries.map((entry) => (
              <Scatter
                key={entry.name}
                name={entry.name}
                data={entry.data}
                fill={entry.color}
                shape={(props: unknown) => renderDot(entry.name, props as DotProps)}
                isAnimationActive={false}
              />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
