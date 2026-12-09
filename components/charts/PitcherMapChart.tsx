"use client";

import { useRouter } from "next/navigation";
import {
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

import { CHART_SERIES as COLORS, chartTheme } from "@/lib/chart-theme";
import type { PitcherMapPoint } from "@/lib/data/pitchers";

type PitcherMapChartProps = { points: PitcherMapPoint[] };
type DotProps = { cx?: number; cy?: number; fill?: string; payload?: PitcherMapPoint };
const pct = (value: number | null) => value === null ? "—" : `${(value * 100).toFixed(1)}%`;

export default function PitcherMapChart({ points }: PitcherMapChartProps) {
  const router = useRouter();
  const groups = new Map<string, PitcherMapPoint[]>();
  for (const point of points) {
    const key = point.archetypeName ?? "Unassigned";
    groups.set(key, [...(groups.get(key) ?? []), point]);
  }

  function MapDot(props: DotProps) {
    if (props.cx === undefined || props.cy === undefined || !props.payload) return <g />;
    return <circle cx={props.cx} cy={props.cy} r={6} fill={props.fill} stroke={chartTheme.surface} strokeWidth={2} className="cursor-pointer outline-none transition-opacity hover:opacity-75" tabIndex={0} role="link" aria-label={`View ${props.payload.fullName}`} onClick={() => router.push(`/pitchers/${props.payload?.mlbPlayerId}`)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") router.push(`/pitchers/${props.payload?.mlbPlayerId}`); }} />;
  }

  return <div className="h-[560px] w-full" role="img" aria-label="Pitcher similarity map">
    <ResponsiveContainer width="100%" height="100%">
      <ScatterChart margin={{ top: 20, right: 24, bottom: 28, left: 4 }}>
        <CartesianGrid stroke={chartTheme.grid} strokeDasharray="4 4" />
        <XAxis type="number" dataKey="mapX" name="Similarity X" stroke={chartTheme.grid} tick={{ fill: chartTheme.axis, fontSize: 12 }} label={{ value: "Model similarity X", position: "insideBottom", offset: -18, fill: chartTheme.axis }} />
        <YAxis type="number" dataKey="mapY" name="Similarity Y" stroke={chartTheme.grid} tick={{ fill: chartTheme.axis, fontSize: 12 }} label={{ value: "Model similarity Y", angle: -90, position: "insideLeft", fill: chartTheme.axis }} />
        <ZAxis range={[70, 70]} />
        <Tooltip cursor={{ strokeDasharray: "4 4", stroke: chartTheme.axis }} content={({ active, payload }) => {
          const point = payload?.[0]?.payload as PitcherMapPoint | undefined;
          if (!active || !point) return null;
          return <div className="max-w-64 rounded-lg bg-surface-raised p-3 text-xs shadow-popover"><p className="font-semibold text-fg">{point.fullName}</p><dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-fg-muted"><dt>Archetype</dt><dd className="text-right font-medium">{point.archetypeName ?? "Unassigned"}</dd><dt>Primary pitch</dt><dd className="text-right font-medium">{point.primaryPitchType ?? "—"}</dd><dt>Fastball</dt><dd className="text-right font-medium">{point.fastballVelocity === null ? "—" : `${point.fastballVelocity.toFixed(1)} mph`}</dd><dt>Whiff rate</dt><dd className="text-right font-medium">{pct(point.overallWhiffRate)}</dd><dt>Confidence</dt><dd className="text-right font-medium">{pct(point.archetypeProbability)}</dd></dl><p className="mt-2 font-medium text-accent">Click to view profile</p></div>;
        }} />
        <Legend verticalAlign="top" height={40} wrapperStyle={{ fontSize: 12, color: chartTheme.textMuted }} />
        {[...groups.entries()].map(([name, data], index) => <Scatter key={name} name={name} data={data} fill={COLORS[index % COLORS.length]} shape={<MapDot />} />)}
      </ScatterChart>
    </ResponsiveContainer>
  </div>;
}
