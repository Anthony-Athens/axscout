import type { StatDelta } from "@/components/ui/Stat";
import TeamChip from "@/components/ui/TeamChip";
import { cn } from "@/lib/cn";
import { MISSING, num, rate, signed, toNumber, type Numberish } from "@/lib/format";
import { leagueRank } from "@/lib/trends";

type SeasonRow = {
  team_abbreviation: string;
  games_played: Numberish;
  wins: number;
  losses: number;
  winning_percentage: Numberish;
  runs_scored: Numberish;
  runs_allowed: Numberish;
  run_differential: Numberish;
};

type RollingRow = {
  team_abbreviation?: string;
  games_played: Numberish;
  wins: number;
  losses: number;
  winning_percentage: Numberish;
  runs_scored_per_game: Numberish;
  runs_allowed_per_game: Numberish;
  run_differential_per_game: Numberish;
};

type FavoriteTeamRow = SeasonRow & { rolling_14?: RollingRow | null };

type Metric = {
  label: string;
  value: string;
  tone?: string;
  rank?: string;
  delta?: StatDelta;
};

function signedTone(value: number | null) {
  if (value === null || value === 0) return undefined;
  return value > 0 ? "text-positive" : "text-negative";
}

function perGame(total: Numberish, games: Numberish) {
  const t = toNumber(total);
  const g = toNumber(games);
  return t === null || !g ? null : t / g;
}

/** Last-14 rate vs. the season rate, as an arrow and a signed difference. */
function formDelta(recent: number | null, season: number | null, digits: number, higherIsBetter = true) {
  if (recent === null || season === null) return undefined;
  const diff = recent - season;
  const flat = Math.abs(diff) < 10 ** -digits / 2;
  const text = signed(diff, digits);
  // Win % reads like a rate stat: "+.050", not "+0.050".
  const label = digits === 3 ? text.replace(/^([+-]?)0\./, "$1.") : text;
  return {
    label: `${label} vs season`,
    direction: flat ? "flat" : diff > 0 ? "up" : "down",
    higherIsBetter,
  } satisfies StatDelta;
}

/** Short rank, e.g. "8th of 30" → "8th". The card says ranks are out of all MLB teams. */
function shortRank(rank: string | undefined) {
  return rank?.split(" of ")[0];
}

const arrows = { up: "▲", down: "▼", flat: "■" } as const;

function DeltaText({ delta }: { delta: StatDelta }) {
  const { direction, higherIsBetter = true } = delta;
  const tone =
    direction === "flat"
      ? "text-fg-subtle"
      : (direction === "up") === higherIsBetter
        ? "text-positive"
        : "text-negative";
  return (
    <span className={tone}>
      <span aria-hidden="true">{arrows[direction]}</span>
      <span className="sr-only">{direction === "up" ? "Up" : direction === "down" ? "Down" : "Unchanged"}</span>{" "}
      {delta.label}
    </span>
  );
}

export default function FavoriteTeamsOverview({
  teams,
  league,
}: {
  teams: FavoriteTeamRow[];
  league: { season: SeasonRow[]; rolling: RollingRow[] };
}) {
  if (!teams.length) {
    return (
      <p className="text-sm text-fg-muted">
        Select favorite teams below to personalize your dashboard.
      </p>
    );
  }

  const pool = {
    winPct: league.season.map((row) => toNumber(row.winning_percentage)),
    diff: league.season.map((row) => toNumber(row.run_differential)),
    l14WinPct: league.rolling.map((row) => toNumber(row.winning_percentage)),
    l14Diff: league.rolling.map((row) => toNumber(row.run_differential_per_game)),
    l14Rs: league.rolling.map((row) => toNumber(row.runs_scored_per_game)),
    l14Ra: league.rolling.map((row) => toNumber(row.runs_allowed_per_game)),
  };

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {teams.map((team) => {
          const rolling = team.rolling_14 ?? null;
          const winPct = toNumber(team.winning_percentage);
          const diff = toNumber(team.run_differential);
          const l14WinPct = toNumber(rolling?.winning_percentage);
          const l14Diff = toNumber(rolling?.run_differential_per_game);
          const l14Rs = toNumber(rolling?.runs_scored_per_game);
          const l14Ra = toNumber(rolling?.runs_allowed_per_game);

          const metrics: Metric[] = [
            {
              label: "Season Win %",
              value: rate(winPct),
              rank: shortRank(leagueRank(pool.winPct, winPct)),
            },
            {
              label: "Season Diff",
              value: signed(diff),
              tone: signedTone(diff),
              rank: shortRank(leagueRank(pool.diff, diff)),
            },
            {
              label: "Last 14",
              value: rolling ? `${rolling.wins}-${rolling.losses}` : MISSING,
              rank: shortRank(leagueRank(pool.l14WinPct, l14WinPct)),
              delta: formDelta(l14WinPct, winPct, 3),
            },
            {
              label: "Last 14 Diff/G",
              value: signed(l14Diff, 2),
              tone: signedTone(l14Diff),
              rank: shortRank(leagueRank(pool.l14Diff, l14Diff)),
              delta: formDelta(l14Diff, perGame(team.run_differential, team.games_played), 2),
            },
            {
              label: "RS/G",
              value: num(l14Rs, 2),
              rank: shortRank(leagueRank(pool.l14Rs, l14Rs)),
              delta: formDelta(l14Rs, perGame(team.runs_scored, team.games_played), 2),
            },
            {
              label: "RA/G",
              value: num(l14Ra, 2),
              rank: shortRank(leagueRank(pool.l14Ra, l14Ra, false)),
              delta: formDelta(l14Ra, perGame(team.runs_allowed, team.games_played), 2, false),
            },
          ];

          return (
            <div
              key={team.team_abbreviation}
              className="rounded-card border border-border bg-surface-raised/50 p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="min-w-0">
                  <TeamChip abbreviation={team.team_abbreviation} size="lg" bare showName />
                </h3>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-fg-muted">
                  {team.wins}-{team.losses}
                </span>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                {metrics.map((metric) => (
                  <div key={metric.label} className="min-w-0">
                    <dt className="text-xs uppercase tracking-wide text-fg-subtle">{metric.label}</dt>
                    <dd className={cn("mt-0.5 font-semibold tabular-nums", metric.tone ?? "text-fg")}>
                      {metric.value}
                      {metric.rank && (
                        <span className="ml-1.5 text-xs font-medium text-fg-muted">· {metric.rank}</span>
                      )}
                    </dd>
                    {metric.delta && (
                      <dd className="mt-0.5 text-xs tabular-nums">
                        <DeltaText delta={metric.delta} />
                      </dd>
                    )}
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-fg-subtle">
        Ranks are among all MLB teams (1st = best; fewest runs allowed ranks 1st). RS/G and RA/G are last-14
        rates; arrows compare the last 14 games with the season rate.
      </p>
    </div>
  );
}
