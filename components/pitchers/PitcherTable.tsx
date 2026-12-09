import Link from "next/link";

import Badge from "@/components/ui/Badge";
import DataTable, { type DataTableColumn } from "@/components/ui/DataTable";
import PitchTypeChip from "@/components/ui/PitchTypeChip";
import TeamChip from "@/components/ui/TeamChip";
import type { PitcherProfile } from "@/lib/data/pitchers";
import {
  explorerHref,
  formatNum,
  formatPct,
  formatRate,
  type PitcherExplorerSearch,
  type PitcherSortKey,
  type SortDirection,
} from "@/lib/pitcher-explorer";

const linkClass =
  "rounded-sm font-semibold text-fg transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

function ArchetypeBadge({ pitcher }: { pitcher: PitcherProfile }) {
  return (
    <Badge tone={pitcher.archetypeName ? "accent" : "neutral"} className="max-w-full truncate">
      {pitcher.archetypeName ?? "Unassigned"}
    </Badge>
  );
}

function MobilePitcherCard({ pitcher }: { pitcher: PitcherProfile }) {
  return (
    <article className="rounded-card border border-border bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={`/pitchers/${pitcher.mlbPlayerId}`} className={`${linkClass} block truncate`}>
            {pitcher.fullName}
          </Link>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-fg-subtle">
            <TeamChip abbreviation={pitcher.teamAbbreviation} size="sm" bare />
            {pitcher.throws && <span>· {pitcher.throws}HP</span>}
            <span>· {pitcher.season}</span>
          </p>
        </div>
        {pitcher.primaryPitchType && <PitchTypeChip code={pitcher.primaryPitchType} />}
      </div>
      <div className="mt-3">
        <ArchetypeBadge pitcher={pitcher} />
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-border pt-3">
        {[
          ["FB Velo", pitcher.fastballVelocity === null ? "—" : `${formatNum(pitcher.fastballVelocity)}`],
          ["Whiff", formatPct(pitcher.overallWhiffRate)],
          ["xwOBA", formatRate(pitcher.overallXwobaAllowed)],
        ].map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-fg-subtle">{label}</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-fg">{value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

export default function PitcherTable({
  pitchers,
  filters,
  sort,
  hasHandedness,
}: {
  pitchers: PitcherProfile[];
  filters: PitcherExplorerSearch;
  sort: { key: PitcherSortKey; direction: SortDirection };
  hasHandedness: boolean;
}) {
  const columns: DataTableColumn<PitcherProfile>[] = [
    {
      key: "name",
      header: "Pitcher",
      sortKey: "name",
      cell: (pitcher) => (
        <>
          <Link href={`/pitchers/${pitcher.mlbPlayerId}`} className={linkClass}>
            {pitcher.fullName}
          </Link>
          <span className="block text-xs text-fg-subtle">{pitcher.season}</span>
        </>
      ),
    },
    {
      key: "team",
      header: "Team",
      sortKey: "team",
      cell: (pitcher) => <TeamChip abbreviation={pitcher.teamAbbreviation} size="sm" />,
    },
    ...(hasHandedness
      ? [{ key: "throws", header: "Hand", cell: (pitcher: PitcherProfile) => pitcher.throws ?? "—" }]
      : []),
    {
      key: "archetype",
      header: "Archetype",
      sortKey: "archetype",
      cell: (pitcher) => <ArchetypeBadge pitcher={pitcher} />,
    },
    {
      key: "confidence",
      header: "Conf.",
      sortKey: "confidence",
      numeric: true,
      cell: (pitcher) => formatPct(pitcher.archetypeProbability),
    },
    {
      key: "pitch",
      header: "Primary",
      cell: (pitcher) => pitcher.primaryPitchType ? <PitchTypeChip code={pitcher.primaryPitchType} /> : "—",
    },
    {
      key: "velocity",
      header: "FB Velo",
      sortKey: "velocity",
      numeric: true,
      cell: (pitcher) => pitcher.fastballVelocity === null ? "—" : `${formatNum(pitcher.fastballVelocity)} mph`,
    },
    {
      key: "whiff",
      header: "Whiff",
      sortKey: "whiff",
      numeric: true,
      cell: (pitcher) => formatPct(pitcher.overallWhiffRate),
    },
    {
      key: "xwoba",
      header: "xwOBA",
      sortKey: "xwoba",
      numeric: true,
      defaultSortDirection: "asc",
      cell: (pitcher) => formatRate(pitcher.overallXwobaAllowed),
    },
    {
      key: "pitches",
      header: "Pitches",
      sortKey: "pitches",
      numeric: true,
      cell: (pitcher) => pitcher.totalPitches.toLocaleString(),
    },
  ];

  return (
    <DataTable
      caption="Pitcher profiles"
      columns={columns}
      rows={pitchers}
      rowKey={(pitcher) => `${pitcher.mlbPlayerId}-${pitcher.season}-${pitcher.periodEnd}`}
      minWidth={hasHandedness ? "1040px" : "980px"}
      mobileBreakpoint="lg"
      mobileCard={(pitcher) => <MobilePitcherCard pitcher={pitcher} />}
      sort={sort}
      sortHref={(key, direction) => explorerHref(filters, { sort: key, dir: direction })}
    />
  );
}
