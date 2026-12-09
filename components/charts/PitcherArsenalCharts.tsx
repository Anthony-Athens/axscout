"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

import { CHART_SERIES as COLORS, chartTheme } from "@/lib/chart-theme";
import type { PitcherProfileVisualizationData } from "@/lib/data/pitchers";

const tooltipStyles = {
  contentStyle: { background: chartTheme.surfaceRaised, border: `1px solid ${chartTheme.grid}`, borderRadius: 8, fontSize: 12 },
  labelStyle: { color: chartTheme.text, fontWeight: 600 },
  itemStyle: { color: chartTheme.textMuted },
};

export default function PitcherArsenalCharts({ data }: { data: PitcherProfileVisualizationData }) {
  return <div className="grid gap-6 xl:grid-cols-2">
    <div className="rounded-card border border-border bg-surface p-5 shadow-card">
      <h2 className="text-xl font-semibold text-fg">Pitch usage</h2>
      <p className="mt-1 text-sm text-fg-muted">Share of observed pitches by pitch type.</p>
      {data.usage.length ? <div className="mt-5 h-80"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.usage} layout="vertical" margin={{ left: 12, right: 44 }}><CartesianGrid stroke={chartTheme.grid} strokeDasharray="4 4" horizontal={false} /><XAxis type="number" domain={[0, "dataMax"]} stroke={chartTheme.grid} tickFormatter={(value: number) => `${Math.round(value * 100)}%`} tick={{ fontSize: 12, fill: chartTheme.axis }} /><YAxis type="category" dataKey="pitchType" width={42} stroke={chartTheme.grid} tick={{ fontSize: 12, fill: chartTheme.textMuted }} /><Tooltip {...tooltipStyles} cursor={{ fill: chartTheme.surfaceRaised }} formatter={(value) => [`${(Number(value) * 100).toFixed(1)}%`, "Usage"]} labelFormatter={(_label, payload) => { const point = payload[0]?.payload as PitcherProfileVisualizationData["usage"][number] | undefined; return point ? `${point.pitchName} · ${point.pitchCount} pitches` : "Pitch usage"; }} /><Bar dataKey="usageRate" radius={[0, 6, 6, 0]}>{data.usage.map((pitch, index) => <Cell key={pitch.pitchType} fill={COLORS[index % COLORS.length]} />)}<LabelList dataKey="pitchCount" position="right" formatter={(value) => String(value ?? "")} fill={chartTheme.axis} fontSize={11} /></Bar></BarChart></ResponsiveContainer></div> : <p className="mt-8 text-sm text-fg-subtle">Pitch usage data is not available.</p>}
    </div>
    <div className="rounded-card border border-border bg-surface p-5 shadow-card">
      <h2 className="text-xl font-semibold text-fg">Pitch movement</h2>
      <p className="mt-1 text-sm leading-6 text-fg-muted">Movement values are aggregated by pitch type and may use Statcast pfx_x/pfx_z-derived features.</p>
      {data.movement.length ? <div className="mt-5 h-80"><ResponsiveContainer width="100%" height="100%"><ScatterChart margin={{ top: 12, right: 18, bottom: 26, left: 4 }}><CartesianGrid stroke={chartTheme.grid} strokeDasharray="4 4" /><XAxis type="number" dataKey="horizontal" name="Horizontal movement" unit=" ft" stroke={chartTheme.grid} tick={{ fontSize: 12, fill: chartTheme.axis }} label={{ value: "Horizontal movement", position: "insideBottom", offset: -16, fill: chartTheme.axis }} /><YAxis type="number" dataKey="vertical" name="Vertical movement" unit=" ft" stroke={chartTheme.grid} tick={{ fontSize: 12, fill: chartTheme.axis }} /><ZAxis type="number" dataKey="usageRate" range={[80, 500]} /><Tooltip cursor={{ strokeDasharray: "4 4", stroke: chartTheme.axis }} formatter={(value, name) => [Number(value).toFixed(2), name]} content={({ active, payload }) => { const point = payload?.[0]?.payload as PitcherProfileVisualizationData["movement"][number] | undefined; if (!active || !point) return null; return <div className="rounded-lg bg-surface-raised p-3 text-xs shadow-popover"><p className="font-semibold text-fg">{point.pitchName}</p><p className="mt-1 text-fg-muted">Horizontal: {point.horizontal.toFixed(2)} ft</p><p className="text-fg-muted">Vertical: {point.vertical.toFixed(2)} ft</p><p className="text-fg-muted">Usage: {(point.usageRate * 100).toFixed(1)}%</p></div>; }} /><Scatter data={data.movement} fill={COLORS[0]} stroke={chartTheme.surface} strokeWidth={2}>{data.movement.map((pitch, index) => <Cell key={pitch.pitchType} fill={COLORS[index % COLORS.length]} />)}</Scatter></ScatterChart></ResponsiveContainer></div> : <p className="mt-8 text-sm text-fg-subtle">Movement coordinates are not available for this arsenal.</p>}
    </div>
  </div>;
}
