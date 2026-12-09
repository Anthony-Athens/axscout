import SampleBadge from "@/components/matchups/SampleBadge";
import { pct, rate } from "@/components/matchups/format";
import EmptyState from "@/components/ui/EmptyState";
import SectionCard from "@/components/ui/SectionCard";
import TeamChip from "@/components/ui/TeamChip";
import type { MatchupTeamPerformance } from "@/lib/data/matchups";

export default function TeamVsArchetypeCard({
  performance,
  teamName,
  archetypeName,
}: {
  performance: MatchupTeamPerformance | null;
  teamName: string;
  archetypeName: string;
}) {
  return (
    <SectionCard
      responsive
      title="Team vs This Archetype"
      description={`${teamName} against all modeled pitchers in ${archetypeName}.`}
    >
      {performance ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <TeamChip abbreviation={performance.teamAbbreviation} showName size="lg" bare />
            <SampleBadge quality={performance.sampleQuality} />
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            {[
              ["PA", performance.plateAppearances.toLocaleString()],
              ["OPS", rate(performance.ops)],
              ["xwOBA", rate(performance.xwoba)],
              ["K%", pct(performance.strikeoutRate)],
              ["BB%", pct(performance.walkRate)],
              ["Hard-hit", pct(performance.hardHitRate)],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0 rounded-lg bg-surface-raised p-2.5 sm:p-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-fg-subtle sm:text-xs">{label}</dt>
                <dd className="mt-1 truncate font-mono text-base font-bold tabular-nums text-fg sm:text-xl">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-fg-subtle">
            {performance.periodStart} – {performance.periodEnd}
          </p>
        </>
      ) : (
        <EmptyState
          responsive
          icon="users"
          title="No team data for this archetype"
          description="Archetype matchup data is not available yet. Run the archetype matchup pipeline to populate this view."
        />
      )}
    </SectionCard>
  );
}
