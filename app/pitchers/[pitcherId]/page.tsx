import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import PitcherArsenalCharts from "@/components/charts/PitcherArsenalCharts";
import ArchetypeMatchupSummary from "@/components/ArchetypeMatchupSummary";
import PageHeader from "@/components/layout/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import SectionCard from "@/components/ui/SectionCard";
import {
  getPitcherProfile,
  getPitcherProfileVisualizationData,
  getSimilarPitchers,
} from "@/lib/data/pitchers";
import { createPageMetadata } from "@/lib/metadata";
import { getArchetypeMatchupSummary } from "@/lib/data/archetype-matchups";

type Props = { params: Promise<{ pitcherId: string }> };
const pct = (value: number | null) => value === null ? "—" : `${(value * 100).toFixed(1)}%`;
const num = (value: number | null, digits = 1) => value === null ? "—" : value.toFixed(digits);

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
  if (!profile) return <EmptyState title="Pitcher profile data is not available yet" description="Apply the pitcher archetype schema and run the pipeline to populate this page." />;
  const arsenal = visualizationResult.data.arsenal;
  const matchupSummary = profile.archetypeId
    ? await getArchetypeMatchupSummary(profile.archetypeId)
    : { data: { teams: [], batters: [] }, error: null };
  return <div className="space-y-8">
    <div className="flex flex-wrap items-start justify-between gap-4"><PageHeader label="Pitcher Profile" title={profile.fullName} description={`${profile.throws ? `Throws ${profile.throws} · ` : ""}${profile.periodStart} through ${profile.periodEnd}`} /><nav className="flex gap-2 text-sm font-semibold"><Link href="/pitchers" className="rounded-lg border border-border-strong bg-surface px-3 py-2 text-fg-muted transition-colors hover:border-accent/60 hover:text-fg">Explorer</Link><Link href="/pitchers/map" className="rounded-lg border border-border-strong bg-surface px-3 py-2 text-fg-muted transition-colors hover:border-accent/60 hover:text-fg">Map</Link></nav></div>
    <aside className="rounded-card border border-accent/30 bg-accent/10 p-5 text-sm leading-6 text-fg-muted">This profile summarizes the pitcher’s arsenal, primary archetype, similar pitchers, and pitch-type characteristics.</aside>
    <div className="grid gap-4 md:grid-cols-4">{[["Primary archetype", profile.archetypeName ?? "Unassigned"], ["Confidence", pct(profile.archetypeProbability)], ["Outlier score", num(profile.outlierScore, 2)], ["Total pitches", profile.totalPitches.toLocaleString()]].map(([label, value]) => <div key={label} className="rounded-card border border-border bg-surface p-5 shadow-card"><p className="text-xs font-semibold uppercase tracking-wide text-fg-subtle">{label}</p><p className="mt-1.5 text-xl font-bold tabular-nums text-fg">{value}</p></div>)}</div>
    <PitcherArsenalCharts data={visualizationResult.data} />
    <SectionCard title="Velocity and movement arsenal" description="Observed pitch-type aggregates; unavailable Statcast fields remain blank rather than imputed.">
      {arsenal.length ? <div className="-mx-2 overflow-x-auto px-2"><table className="min-w-[920px] text-left text-sm"><thead className="sticky top-0 border-b border-border bg-surface-raised text-fg-subtle"><tr>{["Pitch", "Usage", "Count", "Velocity", "Spin", "Vertical", "Horizontal", "Whiff", "CSW", "xwOBA"].map((heading) => <th key={heading} className="whitespace-nowrap px-3 py-3 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-border tabular-nums text-fg-muted">{arsenal.map((pitch) => <tr key={pitch.pitchType} className="transition-colors hover:bg-surface-raised/60"><td className="whitespace-nowrap px-3 py-3 font-semibold text-fg">{pitch.pitchName ?? pitch.pitchType}<span className="ml-2 text-xs font-normal text-fg-subtle">{pitch.pitchType}</span></td><td className="px-3 py-3">{pct(pitch.usageRate)}</td><td className="px-3 py-3">{pitch.pitchCount}</td><td className="whitespace-nowrap px-3 py-3">{num(pitch.avgVelocity)} mph</td><td className="whitespace-nowrap px-3 py-3">{num(pitch.avgSpinRate, 0)} rpm</td><td className="px-3 py-3">{num(pitch.avgIvb)}</td><td className="px-3 py-3">{num(pitch.avgHorizontalBreak)}</td><td className="px-3 py-3">{pct(pitch.whiffRate)}</td><td className="px-3 py-3">{pct(pitch.cswRate)}</td><td className="px-3 py-3">{num(pitch.xwobaAllowed, 3)}</td></tr>)}</tbody></table></div> : <EmptyState title="No arsenal rows available" description="Arsenal data appears after a successful pitcher archetype pipeline run." />}
    </SectionCard>
    <SectionCard title="Similar Pitchers" description="Similar pitchers are identified using standardized arsenal and pitch-profile features. Similarity does not mean identical performance.">
      {similarResult.data.length ? <ol className="grid gap-4 md:grid-cols-2">{similarResult.data.slice(0, 5).map((similar, index) => <li key={similar.mlbPlayerId} className="rounded-lg border border-border bg-surface-raised/40 p-5"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wide text-fg-subtle">#{index + 1} similar</p><Link href={`/pitchers/${similar.mlbPlayerId}`} className="mt-1 inline-flex font-semibold text-accent hover:text-fg">{similar.fullName}</Link></div><span className="rounded-full bg-accent/10 px-2.5 py-1 text-sm font-semibold tabular-nums text-accent ring-1 ring-inset ring-accent/30">{pct(similar.similarityScore)}</span></div><div className="mt-3 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-surface-raised px-2.5 py-1 text-fg-muted ring-1 ring-inset ring-border-strong">{similar.archetypeName ?? "Archetype unavailable"}</span>{similar.sameArchetype ? <span className="rounded-full bg-positive/10 px-2.5 py-1 text-positive ring-1 ring-inset ring-positive/30">Same archetype</span> : null}</div><p className="mt-3 text-sm leading-6 text-fg-muted">{similar.explanation ?? "Similarity is based on the standardized pitcher feature matrix."}</p></li>)}</ol> : <EmptyState title="No similar pitchers available" description="Similarity results appear after at least two eligible pitchers are modeled." />}
    </SectionCard>
    <SectionCard title="How Hitters Perform Against This Archetype" description="This summarizes offensive performance against pitchers in this archetype, not only against this individual pitcher.">
      <ArchetypeMatchupSummary summary={matchupSummary.data} archetypeSlug={profile.archetypeSlug} />
    </SectionCard>
    <p className="text-xs text-fg-subtle">Model {profile.modelVersion ?? "not assigned"} · features {profile.featureVersion} · refreshed {new Date(profile.refreshedAt).toLocaleString()}</p>
  </div>;
}
