import Link from "next/link";

import PitcherMapChart from "@/components/charts/PitcherMapChart";
import PageHeader from "@/components/layout/PageHeader";
import { getPitcherMapFilters, getPitcherMapPoints } from "@/lib/data/pitchers";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({ title: "Pitcher Map | MLB Pitcher Similarity", description: "Explore MLB pitcher similarity in model space using Statcast arsenal analysis, pitch profiles, and AXScout baseball intelligence.", path: "/pitchers/map" });
type Search = { q?: string; season?: string; archetype?: string; role?: string };

export default async function PitcherMapPage({ searchParams }: { searchParams: Promise<Search> }) {
  const filters = await searchParams;
  const result = await getPitcherMapPoints();
  const options = getPitcherMapFilters(result.data);
  const selectedSeason = filters.season ?? options.seasons[0]?.toString();
  const points = result.data.filter((point) =>
    (!filters.q || point.fullName.toLowerCase().includes(filters.q.toLowerCase())) &&
    (!selectedSeason || point.season === Number(selectedSeason)) &&
    (!filters.archetype || point.archetypeId === filters.archetype) &&
    (!filters.role || point.starterShare === null || (filters.role === "starter" ? point.starterShare >= 0.5 : point.starterShare < 0.5))
  );
  return <div className="space-y-8">
    <div className="flex flex-wrap items-start justify-between gap-4"><PageHeader label="Pitcher Intelligence" title="Pitcher Map" description="Explore pitchers in a two-dimensional model similarity space." /><nav className="flex gap-2 text-sm font-semibold"><Link href="/pitchers" className="rounded-lg border border-border-strong bg-surface px-3 py-2 text-fg-muted transition-colors hover:border-accent/60 hover:text-fg">Explorer</Link><Link href="/pitchers/archetypes" className="rounded-lg border border-border-strong bg-surface px-3 py-2 text-fg-muted transition-colors hover:border-accent/60 hover:text-fg">Archetypes</Link></nav></div>
    {result.data.length ? <>
      <aside className="rounded-card border border-accent/30 bg-accent/10 p-5 text-sm leading-6 text-fg-muted">Nearby pitchers have more similar arsenal and pitch-profile characteristics. The X and Y axes represent model similarity space and should not be interpreted as direct baseball metrics.</aside>
      <form className={`grid gap-3 rounded-card border border-border bg-surface p-5 shadow-card ${options.hasRoleData ? "md:grid-cols-5" : "md:grid-cols-4"}`}>
      <input name="q" defaultValue={filters.q} placeholder="Search pitcher" aria-label="Search pitcher" className="rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30" />
      <select name="season" defaultValue={selectedSeason ?? ""} aria-label="Season" className="rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30">{options.seasons.length ? null : <option value="">No seasons</option>}{options.seasons.map((season) => <option key={season} value={season}>{season}</option>)}</select>
      <select name="archetype" defaultValue={filters.archetype ?? ""} aria-label="Archetype" className="rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"><option value="">All archetypes</option>{options.archetypes.map((archetype) => <option key={archetype.id} value={archetype.id}>{archetype.name}</option>)}</select>
      {options.hasRoleData ? <select name="role" defaultValue={filters.role ?? ""} aria-label="Pitcher role" className="rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"><option value="">All roles</option><option value="starter">Starter leaning</option><option value="reliever">Reliever leaning</option></select> : null}
      <button className="rounded-lg bg-accent-strong px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong-hover">Apply filters</button>
      </form>
      {points.length ? <section className="rounded-card border border-border bg-surface p-4 shadow-card sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold text-fg">Similarity space</h2><p className="mt-1 text-sm text-fg-subtle">{points.length} pitchers with stored map coordinates</p></div><p className="text-xs text-fg-subtle">Hover for details · click a point for its profile</p></div><PitcherMapChart points={points} /></section> : <div className="rounded-card border border-dashed border-border-strong bg-surface/60 p-8 text-center"><h2 className="text-lg font-semibold text-fg">No pitchers match these map filters</h2><p className="mt-2 text-sm leading-6 text-fg-muted">Adjust the season, archetype, role, or search filters.</p></div>}
    </> : <section className="rounded-card border border-dashed border-accent/30 bg-gradient-to-br from-accent/10 to-surface p-8 text-center sm:p-12"><p className="text-xs font-semibold uppercase tracking-wide text-accent">Similarity visualization</p><h2 className="mt-2 text-2xl font-bold text-fg">Pitcher Map is coming soon.</h2><p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-fg-muted">This view will plot pitchers in model similarity space so nearby pitchers have similar arsenal and pitch-profile characteristics. The X and Y axes represent model similarity space and should not be interpreted as direct baseball metrics.</p><div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/pitchers" className="rounded-lg bg-accent-strong px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong-hover">Back to Pitcher Explorer</Link><Link href="/pitchers/archetypes" className="rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-fg-muted transition-colors hover:border-accent/60 hover:text-fg">View Archetype Library</Link></div></section>}
    {result.error ? <p className="text-sm text-negative">Pitcher Map data could not be loaded: {result.error}</p> : null}
  </div>;
}
