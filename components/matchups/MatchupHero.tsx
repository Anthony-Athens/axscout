import Link from "next/link";

import SampleBadge from "@/components/matchups/SampleBadge";
import { pct, rate } from "@/components/matchups/format";
import Badge from "@/components/ui/Badge";
import PitchTypeChip from "@/components/ui/PitchTypeChip";
import TeamChip from "@/components/ui/TeamChip";
import type { MatchupPitcher, MatchupTeam, MatchupTeamPerformance } from "@/lib/data/matchups";

function lastName(name: string) {
  if (name.includes(",")) return name.split(",")[0].trim();
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? parts.slice(1).join(" ") : name;
}

/** "Skenes vs CHC" headline with the archetype and the lineup's numbers against it. */
export default function MatchupHero({
  pitcher,
  team,
  performance,
  season,
}: {
  pitcher: MatchupPitcher;
  team: MatchupTeam;
  performance: MatchupTeamPerformance | null;
  season: number;
}) {
  const stats: [string, string][] = performance
    ? [
        ["OPS", rate(performance.ops)],
        ["xwOBA", rate(performance.xwoba)],
        ["K%", pct(performance.strikeoutRate)],
        ["PA", performance.plateAppearances.toLocaleString()],
      ]
    : [];

  return (
    <section
      aria-label="Selected matchup"
      className="relative overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-accent/10 to-transparent" />
      <div className="relative flex flex-col gap-4 p-4 sm:p-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">Selected matchup · {season}</p>
          <h2 className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">
            <span className="break-words">{lastName(pitcher.playerName)}</span>
            <span className="text-lg font-semibold text-fg-subtle sm:text-xl">vs</span>
            <span>{team.teamAbbreviation}</span>
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-fg-muted">{pitcher.playerName}</span>
            {pitcher.teamAbbreviation && <TeamChip abbreviation={pitcher.teamAbbreviation} size="sm" />}
            {pitcher.throws && <Badge>{pitcher.throws}HP</Badge>}
            {pitcher.primaryPitchType && <PitchTypeChip code={pitcher.primaryPitchType} showName />}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {pitcher.primaryArchetypeSlug ? (
              <Link
                href={`/pitchers/archetypes/${pitcher.primaryArchetypeSlug}`}
                className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Badge tone="accent" className="transition-colors hover:bg-accent/20">{pitcher.primaryArchetypeName} →</Badge>
              </Link>
            ) : (
              <Badge tone="accent">{pitcher.primaryArchetypeName}</Badge>
            )}
            <span className="text-xs text-fg-subtle">vs</span>
            <TeamChip abbreviation={team.teamAbbreviation} showName size="sm" />
          </div>
        </div>

        {performance && (
          <div className="min-w-0 lg:w-[22rem]">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-fg-subtle">
                {team.teamAbbreviation} vs this archetype
              </p>
              <SampleBadge quality={performance.sampleQuality} />
            </div>
            <dl className="grid grid-cols-4 gap-px overflow-hidden rounded-lg border border-border bg-border">
              {stats.map(([label, value]) => (
                <div key={label} className="min-w-0 bg-surface-raised px-2.5 py-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-fg-subtle">{label}</dt>
                  <dd className="mt-0.5 truncate font-mono text-sm font-semibold tabular-nums text-fg sm:text-base">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}
