import SampleBadge from "@/components/matchups/SampleBadge";
import { mph, pct, rate } from "@/components/matchups/format";
import DataTable, { type DataTableColumn } from "@/components/ui/DataTable";
import type { MatchupBatterPerformance } from "@/lib/data/matchups";

const columns: DataTableColumn<MatchupBatterPerformance>[] = [
  { key: "name", header: "Batter", className: "font-semibold text-fg", cell: (batter) => batter.fullName },
  { key: "pa", header: "PA", numeric: true, cell: (batter) => batter.plateAppearances },
  { key: "ops", header: "OPS", numeric: true, className: "font-semibold text-fg", cell: (batter) => rate(batter.ops) },
  { key: "xwoba", header: "xwOBA", numeric: true, cell: (batter) => rate(batter.xwoba) },
  { key: "hr", header: "HR", numeric: true, cell: (batter) => batter.homeRuns },
  { key: "k", header: "K%", numeric: true, cell: (batter) => pct(batter.strikeoutRate) },
  { key: "bb", header: "BB%", numeric: true, cell: (batter) => pct(batter.walkRate) },
  { key: "ev", header: "Avg EV", numeric: true, cell: (batter) => mph(batter.avgExitVelocity) },
  { key: "hh", header: "Hard-hit", numeric: true, cell: (batter) => pct(batter.hardHitRate) },
  { key: "sample", header: "Sample", cell: (batter) => <SampleBadge quality={batter.sampleQuality} suffix="" /> },
];

function BatterCard({ batter }: { batter: MatchupBatterPerformance }) {
  return (
    <article className="rounded-lg border border-border bg-surface-raised/40 p-3">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 break-words font-semibold text-fg">{batter.fullName}</p>
        <SampleBadge quality={batter.sampleQuality} suffix="" className="shrink-0" />
      </div>
      <dl className="mt-3 grid grid-cols-4 gap-x-2 gap-y-3">
        {[
          ["OPS", rate(batter.ops)],
          ["xwOBA", rate(batter.xwoba)],
          ["PA", batter.plateAppearances.toString()],
          ["HR", batter.homeRuns.toString()],
          ["K%", pct(batter.strikeoutRate)],
          ["BB%", pct(batter.walkRate)],
          ["EV", batter.avgExitVelocity === null ? "—" : batter.avgExitVelocity.toFixed(1)],
          ["Hard%", pct(batter.hardHitRate)],
        ].map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[11px] uppercase tracking-wide text-fg-subtle">{label}</dt>
            <dd className="mt-0.5 truncate text-sm font-semibold tabular-nums text-fg">{value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

export default function BatterTable({ batters }: { batters: MatchupBatterPerformance[] }) {
  return (
    <DataTable
      bare
      caption="Selected team batters against this archetype"
      columns={columns}
      rows={batters}
      rowKey={(batter) => batter.mlbBatterId}
      minWidth="860px"
      mobileBreakpoint="lg"
      mobileCard={(batter) => <BatterCard batter={batter} />}
    />
  );
}
