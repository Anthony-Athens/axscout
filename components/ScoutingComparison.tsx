import Link from "next/link";

import InjuredBadge from "@/components/InjuredBadge";
import TeamChip from "@/components/ui/TeamChip";
import { cn } from "@/lib/cn";

export type ComparisonRow = {
  label: string;
  teamAValue: string | number;
  teamBValue: string | number;
  /** Raw numbers used to decide the advantage (optional). */
  teamANumber?: number | null;
  teamBNumber?: number | null;
  /** Which direction is better. Omit for neutral rows (e.g. velocity). */
  better?: "higher" | "lower";
};

export type LeaderboardPlayer = {
  mlb_player_id: number;
  full_name: string;
  is_injured?: boolean;
  metrics: Array<{ label: string; value: string | number }>;
};

export type SnapshotSection = {
  title: string;
  rows: Array<{ label: string; value: string | number }>;
};

export function TeamSnapshotCard({
  side,
  teamName,
  abbreviation,
  sections,
}: {
  side: "Team A" | "Team B";
  teamName: string;
  abbreviation: string;
  sections: SnapshotSection[];
}) {
  return (
    <article className="rounded-card border border-border bg-surface p-5 shadow-card">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent">
        {side}
      </p>
      <div className="mt-2 flex items-baseline justify-between gap-4">
        <h3 className="min-w-0 text-lg font-semibold text-fg">{teamName}</h3>
        <TeamChip abbreviation={abbreviation} size="sm" className="shrink-0" />
      </div>
      <div className="mt-5 space-y-5">
        {sections.map((section) => (
          <section key={section.title}>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-accent">
              {section.title}
            </h4>
            <dl className="mt-2 divide-y divide-border border-y border-border">
              {section.rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 py-2.5"
                >
                  <dt className="text-sm text-fg-muted">{row.label}</dt>
                  <dd className="text-right text-sm font-semibold tabular-nums text-fg">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </article>
  );
}

type Advantage = "A" | "B" | "even" | null;

/** Which side is better for a row, or null when it can't be compared. */
export function rowAdvantage(row: ComparisonRow): Advantage {
  if (!row.better || row.teamANumber == null || row.teamBNumber == null) return null;
  const difference = row.teamANumber - row.teamBNumber;
  if (Math.abs(difference) < 1e-9) return "even";
  const aBetter = row.better === "higher" ? difference > 0 : difference < 0;
  return aBetter ? "A" : "B";
}

function AdvantageMark({ advantage, teamA, teamB }: { advantage: Advantage; teamA: string; teamB: string }) {
  if (advantage === null) {
    return <span aria-hidden="true" className="text-fg-subtle">·</span>;
  }
  if (advantage === "even") {
    return (
      <span className="text-[11px] font-semibold uppercase tracking-wide text-fg-subtle">
        Even<span className="sr-only">: no advantage</span>
      </span>
    );
  }
  const team = advantage === "A" ? teamA : teamB;
  return (
    <span className="inline-flex items-center text-sm font-bold text-accent">
      <span aria-hidden="true">{advantage === "A" ? "◀" : "▶"}</span>
      <span className="sr-only">Advantage {team}</span>
    </span>
  );
}

const comparisonGrid =
  "grid grid-cols-[minmax(0,1fr)_minmax(6.5rem,1fr)_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(9rem,1fr)_minmax(0,1fr)]";

/**
 * Side-by-side comparison with a center "advantage" column. Arrows (in
 * accent) point to the better team when a row has numbers and a direction;
 * the leading value is emphasized and the trailing one muted. The team header
 * sticks under the navbar while the table scrolls past.
 */
export function MetricComparison({
  teamA,
  teamB,
  rows,
  title,
}: {
  teamA: string;
  teamB: string;
  rows: ComparisonRow[];
  /** Optional group label shown in the header center. */
  title?: string;
}) {
  const advantages = rows.map(rowAdvantage);
  const aWins = advantages.filter((value) => value === "A").length;
  const bWins = advantages.filter((value) => value === "B").length;
  const compared = advantages.some((value) => value !== null);

  return (
    <div className="rounded-card border border-border bg-surface shadow-card">
      <div
        className={`${comparisonGrid} sticky top-16 z-10 rounded-t-card border-b border-border bg-surface-raised/95 px-3 py-2.5 backdrop-blur sm:px-4`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <TeamChip abbreviation={teamA} size="sm" />
          {compared && <span className="text-xs tabular-nums text-fg-subtle" title={`${teamA} leads ${aWins} of ${rows.length}`}>{aWins}</span>}
        </span>
        <span className="text-center text-[11px] font-semibold uppercase tracking-wide text-fg-subtle">
          {title ?? "Metric"}
        </span>
        <span className="flex min-w-0 items-center justify-end gap-2">
          {compared && <span className="text-xs tabular-nums text-fg-subtle" title={`${teamB} leads ${bWins} of ${rows.length}`}>{bWins}</span>}
          <TeamChip abbreviation={teamB} size="sm" />
        </span>
      </div>
      <dl className="divide-y divide-border">
        {rows.map((row, index) => {
          const advantage = advantages[index];
          return (
            <div key={row.label} className={`${comparisonGrid} px-3 py-2.5 sm:px-4`}>
              <dd
                className={cn(
                  "min-w-0 truncate text-sm font-semibold tabular-nums",
                  advantage === "B" ? "text-fg-subtle" : "text-fg"
                )}
              >
                {row.teamAValue}
              </dd>
              <dt className="flex items-center justify-center gap-2 text-center text-xs text-fg-muted sm:text-sm">
                {advantage === "A" && <AdvantageMark advantage={advantage} teamA={teamA} teamB={teamB} />}
                <span className="min-w-0">{row.label}</span>
                {advantage === "B" && <AdvantageMark advantage={advantage} teamA={teamA} teamB={teamB} />}
                {(advantage === "even") && <AdvantageMark advantage={advantage} teamA={teamA} teamB={teamB} />}
              </dt>
              <dd
                className={cn(
                  "min-w-0 truncate text-right text-sm font-semibold tabular-nums",
                  advantage === "A" ? "text-fg-subtle" : "text-fg"
                )}
              >
                {row.teamBValue}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export function PlayerLeaderboard({
  team,
  title,
  detail,
  players,
  emptyMessage = "No qualified player data available.",
}: {
  team: string;
  title: string;
  detail?: string;
  players: LeaderboardPlayer[];
  emptyMessage?: string;
}) {
  return (
    <article className="rounded-card border border-border bg-surface p-5 shadow-card">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-base font-semibold text-fg">{title}</h3>
        <TeamChip abbreviation={team} size="sm" className="shrink-0" />
      </div>
      {detail && <p className="mt-1 text-xs text-fg-subtle">{detail}</p>}

      {players.length ? (
        <ol className="mt-4 divide-y divide-border border-t border-border">
          {players.map((player, index) => (
            <li key={player.mlb_player_id} className="py-4">
              <div className="flex items-center gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-raised text-xs font-bold text-fg-muted ring-1 ring-inset ring-border-strong">
                  {index + 1}
                </span>
                <Link
                  href={`/trends/individual?playerId=${player.mlb_player_id}`}
                  className="min-w-0 truncate font-semibold text-fg hover:text-accent"
                >
                  {player.full_name}
                </Link>
                {player.is_injured && <InjuredBadge />}
              </div>
              <dl
                className={`mt-3 grid gap-2 pl-10 ${
                  player.metrics.length >= 6
                    ? "grid-cols-2 sm:grid-cols-4"
                    : player.metrics.length === 5
                      ? "grid-cols-2 sm:grid-cols-5"
                      : player.metrics.length === 4
                        ? "grid-cols-2 sm:grid-cols-4"
                        : "grid-cols-3"
                }`}
              >
                {player.metrics.map((metric) => (
                  <div key={metric.label} className="min-w-0">
                    <dt className="text-xs font-medium text-fg-subtle">
                      {metric.label}
                    </dt>
                    <dd className="mt-1 truncate text-sm font-semibold tabular-nums text-fg">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-5 text-sm text-fg-muted">{emptyMessage}</p>
      )}
    </article>
  );
}
