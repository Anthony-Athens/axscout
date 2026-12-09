import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import ArchetypeMatchupTables from "@/components/ArchetypeMatchupTables";
import PageHeader from "@/components/layout/PageHeader";
import ArchetypeFeatureTable from "@/components/pitchers/ArchetypeFeatureTable";
import ArchetypeMemberCard from "@/components/pitchers/ArchetypeMemberCard";
import { buttonClasses } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { PitchMixBar } from "@/components/ui/PitchTypeChip";
import SectionCard from "@/components/ui/SectionCard";
import {
  getBattersVsArchetype,
  getTeamVsArchetype,
  type MatchupSort,
} from "@/lib/data/archetype-matchups";
import { getPitcherArchetype, listArchetypePitchers, type PitcherArchetype } from "@/lib/data/pitchers";
import { num } from "@/lib/format";
import { createPageMetadata } from "@/lib/metadata";
import { archetypePitchMix } from "@/lib/pitcher-explorer";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ teamSort?: string; batterSort?: string }>;
};

const reviewedDescription = (value: string | null) =>
  value && !value.startsWith("A data-driven arsenal cluster") ? value : "Description pending review.";

const matchupSort = (value: string | undefined): MatchupSort =>
  value === "worst_ops" || value === "highest_xwoba" || value === "lowest_strikeout"
    ? value
    : "best_ops";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const archetype = (await getPitcherArchetype(slug)).data;
  const name = archetype?.name ?? "Pitcher Archetype";
  return createPageMetadata({
    title: `${name} | MLB Pitcher Archetype`,
    description: `${name} defining features, representative pitchers, matchup context, and Statcast arsenal similarity analysis from AXScout baseball intelligence.`,
    path: `/pitchers/archetypes/${slug}`,
  });
}

function SummaryTiles({ archetype }: { archetype: PitcherArchetype }) {
  const tiles: [string, string][] = [
    ["Pitchers", archetype.pitcherCount.toString()],
    ["Representative", archetype.representativeName ?? "Unavailable"],
    ["Silhouette", num(archetype.silhouetteScore, 3)],
    ["Model", archetype.modelVersion],
    ["Features", archetype.featureVersion],
  ];
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      {tiles.map(([label, value]) => (
        <div key={label} className="min-w-0 rounded-lg border border-border bg-surface-raised p-3 sm:p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-fg-subtle">{label}</p>
          <p className="mt-1.5 break-words text-base font-bold text-fg sm:text-lg">{value}</p>
        </div>
      ))}
    </div>
  );
}

export default async function PitcherArchetypePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const filters = searchParams ? await searchParams : {};
  const archetypeResult = await getPitcherArchetype(slug);
  const archetype = archetypeResult.data;
  if (!archetype && !archetypeResult.error) notFound();
  if (!archetype) {
    return (
      <EmptyState
        title="Archetype data is not available yet"
        description="Apply the pitcher archetype schema and run the pipeline."
      />
    );
  }

  const teamSort = matchupSort(filters.teamSort);
  const batterSort = matchupSort(filters.batterSort);
  const [pitchersResult, teamMatchups, batterMatchups] = await Promise.all([
    listArchetypePitchers(archetype.archetypeId),
    getTeamVsArchetype(archetype.archetypeId, teamSort),
    getBattersVsArchetype(archetype.archetypeId, batterSort),
  ]);
  const pitchers = pitchersResult.data;
  const mix = archetypePitchMix(pitchers, archetype.archetypeId);

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          responsive
          label={`${archetype.season} · ${archetype.modelVersion}`}
          title={archetype.name}
          description={reviewedDescription(archetype.shortDescription)}
        />
        <nav aria-label="Pitcher tools" className="flex gap-2">
          <Link href="/pitchers/archetypes" className={buttonClasses({ variant: "secondary", size: "sm" })}>
            All archetypes
          </Link>
          <Link href="/pitchers/map" className={buttonClasses({ variant: "secondary", size: "sm" })}>
            Map
          </Link>
        </nav>
      </div>

      <SectionCard
        responsive
        title="Archetype Summary"
        description="This group’s size, representative pitcher, arsenal fingerprint, and current model context."
      >
        <SummaryTiles archetype={archetype} />
        {mix.length ? (
          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-fg-subtle">
              Arsenal fingerprint · primary pitch of members
            </p>
            <PitchMixBar className="mt-2" items={mix} label={`Primary pitch of ${archetype.name} pitchers`} />
          </div>
        ) : null}
      </SectionCard>

      <SectionCard
        title="Defining Features"
        description="Cluster-center values are standardized model values, not raw baseball units."
      >
        <ArchetypeFeatureTable features={archetype.features} />
      </SectionCard>

      <SectionCard
        title="Pitchers in This Archetype"
        description="Membership confidence is a distance-based model proxy, not a scouting certainty."
      >
        {pitchers.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pitchers.map((pitcher) => (
              <ArchetypeMemberCard key={`${pitcher.mlbPlayerId}-${pitcher.periodEnd}`} pitcher={pitcher} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No memberships available"
            description="Membership rows appear after the model pipeline completes."
          />
        )}
      </SectionCard>

      <div id="matchup-intelligence">
        <ArchetypeMatchupTables
          teams={teamMatchups.data}
          batters={batterMatchups.data}
          teamSort={teamSort}
          batterSort={batterSort}
        />
      </div>

      <SectionCard
        title="Model Notes"
        description="Archetype names may be model-generated placeholders unless manually reviewed."
      >
        <div className="space-y-2 text-sm leading-6 text-fg-muted">
          <p>
            Archetype labels can be manually reviewed and refined after inspecting representative pitchers and
            defining features.
          </p>
          <p>
            Cluster membership describes similarity in the current standardized feature space, not a permanent
            scouting label. Model versions, feature inputs, and sample windows can change assignments over time.
          </p>
        </div>
      </SectionCard>
    </div>
  );
}
