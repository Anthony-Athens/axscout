import Link from "next/link";

import PageHeader from "@/components/layout/PageHeader";
import Badge from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { PitchMixBar } from "@/components/ui/PitchTypeChip";
import { listPitcherArchetypes, listPitchers } from "@/lib/data/pitchers";
import { createPageMetadata } from "@/lib/metadata";
import { archetypePitchMix } from "@/lib/pitcher-explorer";

export const metadata = createPageMetadata({
  title: "Archetype Library | MLB Pitcher Archetypes",
  description: "Browse data-driven MLB pitcher archetypes built from Statcast arsenal analysis, pitch-profile features, and pitcher similarity.",
  path: "/pitchers/archetypes",
});

const featureName = (value: string) => value.replace(/^missingindicator_/, "Missing: ").replaceAll("_", " ");
const reviewedDescription = (value: string | null) =>
  value && !value.startsWith("A data-driven arsenal cluster") ? value : "Description pending review.";

export default async function PitcherArchetypesPage() {
  const [result, pitchersResult] = await Promise.all([listPitcherArchetypes(), listPitchers()]);

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          responsive
          label="Pitcher Intelligence"
          title="Archetype Library"
          description="Pitchers are grouped using arsenal and pitch-profile features."
        />
        <nav aria-label="Pitcher tools" className="flex gap-2">
          <Link href="/pitchers" className={buttonClasses({ variant: "secondary", size: "sm" })}>Explorer</Link>
          <Link href="/pitchers/map" className={buttonClasses({ variant: "secondary", size: "sm" })}>Pitcher Map</Link>
        </nav>
      </div>

      <aside className="rounded-card border border-warning/30 bg-warning/10 p-4 text-sm leading-6 text-fg-muted sm:p-5">
        <span className="font-semibold text-warning">Model-generated names.</span> Archetype labels summarize statistical
        clusters and may be placeholders until manually reviewed. Don’t treat them as fixed scouting classifications.
      </aside>

      {result.data.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {result.data.map((item) => {
            const mix = archetypePitchMix(pitchersResult.data, item.archetypeId);
            return (
              <article
                key={item.archetypeId}
                className="group relative flex flex-col rounded-card border border-border bg-surface p-5 shadow-card transition-colors duration-150 hover:border-accent/50 sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-bold text-fg sm:text-xl">
                    <Link
                      href={`/pitchers/archetypes/${item.slug}`}
                      className="rounded-sm after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent"
                    >
                      {item.name}
                    </Link>
                  </h2>
                  <Badge tone="accent" className="shrink-0 tabular-nums">{item.pitcherCount} pitchers</Badge>
                </div>
                <p className="mt-2 text-sm leading-6 text-fg-muted">{reviewedDescription(item.shortDescription)}</p>

                <div className="mt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-fg-subtle">Arsenal fingerprint</p>
                  {mix.length ? (
                    <PitchMixBar
                      className="mt-2"
                      items={mix}
                      label={`Primary pitch of ${item.name} pitchers`}
                    />
                  ) : (
                    <p className="mt-2 text-xs text-fg-subtle">No member pitch data yet.</p>
                  )}
                </div>

                <div className="mt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-fg-subtle">Defining features</p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {item.features.slice(0, 3).map((feature) => (
                      <li key={feature.name}>
                        <Badge className="capitalize">{featureName(feature.name)}</Badge>
                      </li>
                    ))}
                  </ul>
                </div>

                <div aria-hidden="true" className="min-h-5 flex-1" />
                <dl className="grid grid-cols-2 gap-2 border-t border-border pt-4 text-xs text-fg-subtle">
                  <div className="col-span-2 min-w-0">
                    <dt>Representative</dt>
                    <dd className="mt-0.5 truncate font-medium text-fg-muted">{item.representativeName ?? "Unavailable"}</dd>
                  </div>
                  <div>
                    <dt>Season · model</dt>
                    <dd className="mt-0.5 font-medium text-fg-muted">{item.season} · {item.modelVersion}</dd>
                  </div>
                  <div>
                    <dt>Silhouette</dt>
                    <dd className="mt-0.5 font-medium tabular-nums text-fg-muted">{item.silhouetteScore?.toFixed(3) ?? "—"}</dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon="layers"
          title={result.error ? "Pitcher archetype data is unavailable" : "No pitcher archetypes have been generated"}
          description="If pitcher archetype data is unavailable, run the pitcher archetype pipeline to populate this page."
        />
      )}

      <p className="text-xs text-fg-subtle">
        Fingerprints show the share of each archetype’s pitchers by primary pitch type. Colors match pitch types across AXScout.
      </p>
    </div>
  );
}
