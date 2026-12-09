import { pct, rate } from "@/components/matchups/format";
import type { MatchupBatterPerformance } from "@/lib/data/matchups";

function bestBy(
  rows: MatchupBatterPerformance[],
  value: (row: MatchupBatterPerformance) => number | null,
  direction: "highest" | "lowest" = "highest"
) {
  return rows
    .filter((row) => value(row) !== null)
    .sort((a, b) => {
      const aValue = value(a) ?? 0;
      const bValue = value(b) ?? 0;
      return direction === "highest" ? bValue - aValue : aValue - bValue;
    })[0];
}

type Signal = { label: string; name: string; metric: string; sample: string };

/** Descriptive leaders among the selected lineup's batters. */
export default function MatchupIndicators({ batters }: { batters: MatchupBatterPerformance[] }) {
  const bestOps = bestBy(batters, (row) => row.ops);
  const highestXwoba = bestBy(batters, (row) => row.xwoba);
  const lowestStrikeout = bestBy(batters, (row) => row.strikeoutRate, "lowest");
  const mostPa = bestBy(batters, (row) => row.plateAppearances);
  const signals = [
    bestOps && { label: "Best OPS", name: bestOps.fullName, metric: `${rate(bestOps.ops)} OPS`, sample: `${bestOps.plateAppearances} PA` },
    highestXwoba && { label: "Highest xwOBA", name: highestXwoba.fullName, metric: rate(highestXwoba.xwoba), sample: `${highestXwoba.plateAppearances} PA` },
    lowestStrikeout && { label: "Lowest K rate", name: lowestStrikeout.fullName, metric: pct(lowestStrikeout.strikeoutRate), sample: `${lowestStrikeout.plateAppearances} PA` },
    mostPa && { label: "Most PA", name: mostPa.fullName, metric: `${mostPa.plateAppearances} PA`, sample: "Largest sample" },
  ].filter((signal): signal is Signal => Boolean(signal));

  if (!signals.length) return null;

  return (
    <section className="min-w-0" aria-labelledby="signals-heading">
      <h2 id="signals-heading" className="text-lg font-semibold text-fg sm:text-xl">Matchup Indicators</h2>
      <p className="mt-1 text-sm text-fg-muted">Descriptive leaders within the available sample.</p>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-2">
        {signals.map((signal) => (
          <article key={signal.label} className="min-w-0 rounded-card border border-border bg-surface p-3 shadow-card">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-accent sm:text-xs">{signal.label}</p>
            <p className="mt-1 truncate text-sm font-semibold text-fg">{signal.name}</p>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2">
              <p className="font-mono font-bold tabular-nums text-fg">{signal.metric}</p>
              <p className="text-xs text-fg-subtle">{signal.sample}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
