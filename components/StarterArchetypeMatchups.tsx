import Link from "next/link";
import type { ReactNode } from "react";

import type { StarterArchetypeMatchup } from "@/lib/data/archetype-matchups";
import { num, pct } from "@/lib/format";

function Metric({ label, value, className }: { label: string; value: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-xs uppercase tracking-wide text-fg-subtle">{label}</dt>
      <dd className="font-semibold tabular-nums text-fg">{value}</dd>
    </div>
  );
}

function StarterCard({ row }: { row: StarterArchetypeMatchup }) {
  const performance = row.teamPerformance;
  return (
    <article className="rounded-card border border-border bg-surface p-5 shadow-card">
      <p className="font-semibold text-fg">{row.pitcherName}</p>
      <Link
        href={`/pitchers/archetypes/${row.archetypeSlug}`}
        className="mt-1 inline-flex text-sm font-semibold text-accent hover:text-fg"
      >
        {row.archetypeName}
      </Link>
      <p className="mt-3 text-sm text-fg-muted">{row.opponentAbbreviation} offense vs this archetype</p>
      {performance ? (
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <Metric label="OPS" value={num(performance.ops, 3)} />
          <Metric label="xwOBA" value={num(performance.xwoba, 3)} />
          <Metric label="K%" value={pct(performance.strikeoutRate)} />
          <Metric label="BB%" value={pct(performance.walkRate)} />
          <Metric
            label="Sample"
            className="col-span-2 capitalize"
            value={`${performance.sampleQuality} · ${performance.plateAppearances} PA`}
          />
        </dl>
      ) : (
        <p className="mt-3 rounded-lg bg-surface-raised p-3 text-sm text-fg-muted">
          Archetype matchup data is not available yet for this starter.
        </p>
      )}
    </article>
  );
}

export default function StarterArchetypeMatchups({ rows }: { rows: StarterArchetypeMatchup[] }) {
  return (
    <section className="mt-8" aria-labelledby="archetype-matchups-heading">
      <div className="mb-5">
        <h2 id="archetype-matchups-heading" className="text-xl font-semibold text-fg">
          Archetype Matchup Intelligence
        </h2>
        <p className="mt-1 text-sm text-fg-muted">
          Optional context for expected starters; existing Scouting Report calculations are unchanged.
        </p>
      </div>
      {rows.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((row) => (
            <StarterCard key={`${row.mlbPlayerId}-${row.opponentAbbreviation}`} row={row} />
          ))}
        </div>
      ) : (
        <p className="rounded-card border border-dashed border-border-strong bg-surface/60 p-6 text-center text-sm text-fg-muted">
          Archetype matchup data is not available yet for this starter.
        </p>
      )}
    </section>
  );
}
