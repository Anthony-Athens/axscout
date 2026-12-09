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

import ChartTooltip from "@/components/charts/ChartTooltip";
import PitchTypeChip from "@/components/ui/PitchTypeChip";
import {
  axisProps,
  chartTheme,
  gridProps,
  pitchTypeColor,
  tooltipCursor,
} from "@/lib/chart-theme";
import type { PitcherProfileVisualizationData } from "@/lib/data/pitchers";

type UsagePoint = PitcherProfileVisualizationData["usage"][number];
type MovementPoint = PitcherProfileVisualizationData["movement"][number];

function PitchLegend({ pitches }: { pitches: { pitchType: string; pitchName: string }[] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Pitch types">
      {pitches.map((pitch) => (
        <li key={pitch.pitchType}>
          <PitchTypeChip code={pitch.pitchType} name={pitch.pitchName} />
        </li>
      ))}
    </ul>
  );
}

export default function PitcherArsenalCharts({ data }: { data: PitcherProfileVisualizationData }) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="rounded-card border border-border bg-surface p-4 shadow-card sm:p-5">
        <h2 className="text-lg font-semibold text-fg sm:text-xl">Pitch usage</h2>
        <p className="mt-1 text-sm text-fg-muted">Share of observed pitches by pitch type.</p>
        {data.usage.length ? (
          <>
            <div className="mt-5 h-64 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.usage} layout="vertical" margin={{ left: 4, right: 44 }}>
                  <CartesianGrid {...gridProps} horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, "dataMax"]}
                    {...axisProps}
                    tickFormatter={(value: number) => `${Math.round(value * 100)}%`}
                  />
                  <YAxis
                    type="category"
                    dataKey="pitchType"
                    width={36}
                    {...axisProps}
                    tick={{ fontSize: 12, fill: chartTheme.textMuted }}
                  />
                  <Tooltip
                    cursor={{ fill: chartTheme.surfaceRaised }}
                    content={({ active, payload }) => {
                      const point = payload?.[0]?.payload as UsagePoint | undefined;
                      if (!active || !point) return null;
                      return (
                        <ChartTooltip
                          title={point.pitchName}
                          rows={[
                            {
                              label: "Usage",
                              value: `${(point.usageRate * 100).toFixed(1)}%`,
                              color: pitchTypeColor(point.pitchType),
                            },
                            { label: "Pitches", value: point.pitchCount },
                          ]}
                        />
                      );
                    }}
                  />
                  <Bar dataKey="usageRate" radius={[0, 6, 6, 0]} isAnimationActive={false}>
                    {data.usage.map((pitch) => (
                      <Cell key={pitch.pitchType} fill={pitchTypeColor(pitch.pitchType)} />
                    ))}
                    <LabelList
                      dataKey="pitchCount"
                      position="right"
                      formatter={(value) => String(value ?? "")}
                      fill={chartTheme.axis}
                      fontSize={11}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <PitchLegend pitches={data.usage} />
          </>
        ) : (
          <p className="mt-8 text-sm text-fg-subtle">Pitch usage data is not available.</p>
        )}
      </div>

      <div className="rounded-card border border-border bg-surface p-4 shadow-card sm:p-5">
        <h2 className="text-lg font-semibold text-fg sm:text-xl">Pitch movement</h2>
        <p className="mt-1 text-sm leading-6 text-fg-muted">
          Movement values are aggregated by pitch type and may use Statcast pfx_x/pfx_z-derived features.
        </p>
        {data.movement.length ? (
          <>
            <div className="mt-5 h-64 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 12, right: 18, bottom: 26, left: 4 }}>
                  <CartesianGrid {...gridProps} />
                  <XAxis
                    type="number"
                    dataKey="horizontal"
                    name="Horizontal movement"
                    unit=" ft"
                    {...axisProps}
                    label={{ value: "Horizontal movement", position: "insideBottom", offset: -16, fill: chartTheme.axis, fontSize: 12 }}
                  />
                  <YAxis type="number" dataKey="vertical" name="Vertical movement" unit=" ft" {...axisProps} />
                  <ZAxis type="number" dataKey="usageRate" range={[80, 500]} />
                  <Tooltip
                    cursor={tooltipCursor}
                    content={({ active, payload }) => {
                      const point = payload?.[0]?.payload as MovementPoint | undefined;
                      if (!active || !point) return null;
                      return (
                        <ChartTooltip
                          title={point.pitchName}
                          rows={[
                            {
                              label: "Horizontal",
                              value: `${point.horizontal.toFixed(2)} ft`,
                              color: pitchTypeColor(point.pitchType),
                            },
                            { label: "Vertical", value: `${point.vertical.toFixed(2)} ft` },
                            { label: "Usage", value: `${(point.usageRate * 100).toFixed(1)}%` },
                          ]}
                        />
                      );
                    }}
                  />
                  <Scatter
                    data={data.movement}
                    fill={chartTheme.accent}
                    stroke={chartTheme.surface}
                    strokeWidth={2}
                    isAnimationActive={false}
                  >
                    {data.movement.map((pitch) => (
                      <Cell key={pitch.pitchType} fill={pitchTypeColor(pitch.pitchType)} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            <PitchLegend pitches={data.movement} />
          </>
        ) : (
          <p className="mt-8 text-sm text-fg-subtle">Movement coordinates are not available for this arsenal.</p>
        )}
      </div>
    </div>
  );
}
