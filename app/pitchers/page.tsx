import PageHeader from "@/components/layout/PageHeader";
import PitcherFilters from "@/components/pitchers/PitcherFilters";
import PitcherPager from "@/components/pitchers/PitcherPager";
import PitcherTable from "@/components/pitchers/PitcherTable";
import PitcherToolNav from "@/components/pitchers/PitcherToolNav";
import EmptyState from "@/components/ui/EmptyState";
import SegmentedLinks from "@/components/ui/SegmentedLinks";
import {
  PITCHER_PAGE_SIZE,
  getPitcherArchetypeRefreshStatus,
  getPitcherExplorerOptions,
  listPitcherArchetypes,
  listPitcherPage,
} from "@/lib/data/pitchers";
import { createPageMetadata } from "@/lib/metadata";
import {
  activeFilterCount,
  explorerHref,
  parseSort,
  type PitcherExplorerSearch,
  type PitcherSortKey,
} from "@/lib/pitcher-explorer";

export const metadata = createPageMetadata({
  title: "Pitcher Archetype Explorer",
  description: "Explore MLB pitcher archetypes, pitch mixes, arsenal profiles, similarity groups, and Statcast-powered pitcher classification with AXScout.",
  path: "/pitchers",
});

/** Sort shortcuts for the phone card layout, where there are no column headers. */
const MOBILE_SORTS: { key: PitcherSortKey; label: string; direction: "asc" | "desc" }[] = [
  { key: "name", label: "Name", direction: "asc" },
  { key: "velocity", label: "Velo", direction: "desc" },
  { key: "whiff", label: "Whiff", direction: "desc" },
  { key: "xwoba", label: "xwOBA", direction: "asc" },
];

export default async function PitchersPage({ searchParams }: { searchParams: Promise<PitcherExplorerSearch> }) {
  const filters = await searchParams;
  const [options, archetypeResult, refreshResult] = await Promise.all([
    getPitcherExplorerOptions(),
    listPitcherArchetypes(),
    getPitcherArchetypeRefreshStatus(),
  ]);
  const { teams, hasHandedness } = options;
  const pitcherResult = await listPitcherPage(filters, hasHandedness);
  const { rows: pitchers, matching, total, page, pageCount } = pitcherResult.data;

  const seasons = [...new Set(archetypeResult.data.map((item) => item.season))].sort((a, b) => b - a);
  const archetypes = archetypeResult.data.map((item) => ({ id: item.archetypeId, name: item.name }));

  const sort = parseSort(filters);
  const unavailable = pitcherResult.error !== null;
  const firstRow = (page - 1) * PITCHER_PAGE_SIZE + 1;

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <PageHeader
        responsive
        label="Pitcher Intelligence"
        title="Pitcher Archetype Explorer"
        description="Explore how MLB pitchers are grouped by arsenal shape, pitch mix, velocity, movement profile, and similar-pitcher relationships."
      />

      <PitcherToolNav />

      <details className="group rounded-card border border-accent/30 bg-accent/10 text-sm leading-6 text-fg-muted">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold text-fg [&::-webkit-details-marker]:hidden">
          What is a pitcher archetype?
          <span aria-hidden="true" className="text-fg-subtle transition-transform group-open:rotate-180">▾</span>
        </summary>
        <p className="border-t border-accent/20 px-4 py-3">
          Pitcher archetypes group pitchers with similar pitch mixes, movement profiles, velocity bands, and outcome
          indicators. These groups help compare pitchers and evaluate matchup context.
        </p>
      </details>

      <section id="explore-pitchers" className="min-w-0 scroll-mt-20 space-y-4" aria-labelledby="explore-pitchers-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="explore-pitchers-heading" className="text-xl font-semibold text-fg">Explore Pitchers</h2>
            <p className="mt-1 text-sm text-fg-muted">
              {pitchers.length > 0 && pageCount > 1 && (
                <>
                  Showing{" "}
                  <span className="tabular-nums">
                    {firstRow.toLocaleString()}–{(firstRow + pitchers.length - 1).toLocaleString()}
                  </span>{" "}
                  of{" "}
                </>
              )}
              <span className="tabular-nums">{matching.toLocaleString()}</span> matching ·{" "}
              <span className="tabular-nums">{total.toLocaleString()}</span> profiles · select a column header to sort.
            </p>
          </div>
        </div>

        <PitcherFilters
          filters={filters}
          seasons={seasons}
          teams={teams}
          archetypes={archetypes}
          hasHandedness={hasHandedness}
          activeCount={activeFilterCount(filters)}
        />

        {pitchers.length > 0 && (
          <SegmentedLinks
            label="Sort pitchers"
            className="lg:hidden"
            segments={MOBILE_SORTS.map((option) => ({
              label: option.label,
              href: explorerHref(filters, { sort: option.key, dir: option.direction }),
              active: sort.key === option.key,
            }))}
          />
        )}

        {pitchers.length ? (
          <>
            <PitcherTable pitchers={pitchers} filters={filters} sort={sort} hasHandedness={hasHandedness} />
            <PitcherPager filters={filters} page={page} pageCount={pageCount} />
          </>
        ) : (
          <EmptyState
            title={unavailable ? "Pitcher archetype data is unavailable" : "No pitcher profiles match these filters"}
            description={
              unavailable
                ? "If pitcher archetype data is unavailable, run the pitcher archetype pipeline to populate this page."
                : "Adjust the filters, or run the pitcher archetype pipeline to populate profiles."
            }
            action={unavailable ? undefined : { label: "Reset filters", href: "/pitchers" }}
          />
        )}

        <p className="text-xs text-fg-subtle">
          {refreshResult.data
            ? `Last refreshed ${new Date(refreshResult.data.finishedAt).toLocaleString()} · ${refreshResult.data.recordsLoaded} output rows`
            : "No completed pitcher archetype refresh is recorded yet."}
        </p>
      </section>
    </div>
  );
}
