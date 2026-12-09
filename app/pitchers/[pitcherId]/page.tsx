import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import ArchetypeMatchupSummary from "@/components/ArchetypeMatchupSummary";
import PitcherArsenalCharts from "@/components/charts/PitcherArsenalCharts";
import ArsenalTable from "@/components/pitchers/ArsenalTable";
import PitcherProfileHeader from "@/components/pitchers/PitcherProfileHeader";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import SectionCard from "@/components/ui/SectionCard";
import { getArchetypeMatchupSummary } from "@/lib/data/archetype-matchups";
import {
  getPitcherProfile,
  getPitcherProfileVisualizationData,
  getSimilarPitchers,
} from "@/lib/data/pitchers";
import { createPageMetadata } from "@/lib/metadata";
import { formatPct } from "@/lib/pitcher-explorer";

type Props = { params: Promise<{ pitcherId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pitcherId } = await params;
  const id = Number(pitcherId);
  const profile = Number.isInteger(id) ? (await getPitcherProfile(id)).data : null;
  const name = profile?.fullName ?? "Pitcher Profile";
  return createPageMetadata({
    title: `${name} Pitcher Archetype & Arsenal Profile`,
    description: `${name} MLB pitcher archetype, Statcast arsenal analysis, pitch movement, and similar-pitcher comparisons from AXScout baseball intelligence.`,
    path: `/pitchers/${pitcherId}`,
  });
}

export default async function PitcherProfilePage({ params }: Props) {
  const { pitcherId } = await params;
  const id = Number(pitcherId);
  if (!Number.isInteger(id)) notFound();
  const [profileResult, visualizationResult, similarResult] = await Promise.all([
    getPitcherProfile(id),
    getPitcherProfileVisualizationData(id),
    getSimilarPitchers(id),
  ]);
  const profile = profileResult.data;
  if (!profile && !profileResult.error) notFound();
  if (!profile) {
    return (
      <EmptyState
        icon="alert"
        title="Pitcher profile data is not available yet"
        description="Apply the pitcher archetype schema and run the pipeline to populate this page."
        action={{ label: "Back to explorer", href: "/pitchers" }}
      />
    );
  }
  const arsenal = visualizationResult.data.arsenal;
  const matchupSummary = profile.archetypeId
    ? await getArchetypeMatchupSummary(profile.archetypeId)
    : { data: { teams: [], batters: [] }, error: null };

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <PitcherProfileHeader profile={profile} arsenal={arsenal} />

      <PitcherArsenalCharts data={visualizationResult.data} />

      <SectionCard
        responsive
        title="Velocity and movement arsenal"
        description="Observed pitch-type aggregates; unavailable Statcast fields remain blank rather than imputed."
      >
        {arsenal.length ? (
          <ArsenalTable arsenal={arsenal} />
        ) : (
          <EmptyState title="No arsenal rows available" description="Arsenal data appears after a successful pitcher archetype pipeline run." />
        )}
      </SectionCard>

      <SectionCard
        responsive
        title="Similar Pitchers"
        description="Identified using standardized arsenal and pitch-profile features. Similarity does not mean identical performance."
      >
        {similarResult.data.length ? (
          <ol className="grid gap-3 md:grid-cols-2">
            {similarResult.data.slice(0, 5).map((similar, index) => (
              <li key={similar.mlbPlayerId} className="rounded-lg border border-border bg-surface-raised/40 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-fg-subtle">#{index + 1} similar</p>
                    <Link
                      href={`/pitchers/${similar.mlbPlayerId}`}
                      className="mt-1 inline-flex rounded-sm font-semibold text-fg transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {similar.fullName}
                    </Link>
                  </div>
                  <Badge tone="accent" className="tabular-nums">
                    {formatPct(similar.similarityScore)}
                    <span className="sr-only"> similarity</span>
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge>{similar.archetypeName ?? "Archetype unavailable"}</Badge>
                  {similar.sameArchetype ? <Badge tone="positive">Same archetype</Badge> : null}
                </div>
                <p className="mt-3 text-sm leading-6 text-fg-muted">
                  {similar.explanation ?? "Similarity is based on the standardized pitcher feature matrix."}
                </p>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState title="No similar pitchers available" description="Similarity results appear after at least two eligible pitchers are modeled." />
        )}
      </SectionCard>

      <SectionCard
        responsive
        title="How Hitters Perform Against This Archetype"
        description="This summarizes offensive performance against pitchers in this archetype, not only against this individual pitcher."
      >
        <ArchetypeMatchupSummary summary={matchupSummary.data} archetypeSlug={profile.archetypeSlug} />
      </SectionCard>

      <p className="text-xs text-fg-subtle">
        Model {profile.modelVersion ?? "not assigned"} · features {profile.featureVersion} · outlier score{" "}
        {profile.outlierScore?.toFixed(2) ?? "—"} · refreshed {new Date(profile.refreshedAt).toLocaleString()}
      </p>
    </div>
  );
}
