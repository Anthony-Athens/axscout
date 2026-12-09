import type { WeeklyMetricPoint } from "@/components/charts/WeeklyMetricChart";
import { ordinal, toNumber } from "@/lib/format";

/**
 * League rank (1 = best) of `value` among `values`. Ties share a rank.
 * Returns e.g. "8th of 30", or undefined when it can't be ranked.
 */
export function leagueRank(
  values: Array<number | null>,
  value: number | null | undefined,
  higherIsBetter = true
) {
  if (value === null || value === undefined) return undefined;
  const pool = values.filter((entry): entry is number => entry !== null);
  if (pool.length < 2) return undefined;
  const better = pool.filter((entry) => (higherIsBetter ? entry > value : entry < value)).length;
  return `${ordinal(better + 1)} of ${pool.length}`;
}

/** Mean of `key` across all rows for each week. */
export function weeklyLeagueAverage<T extends { week_start_date: string }>(rows: T[], key: keyof T) {
  const sums = new Map<string, { total: number; count: number }>();
  for (const row of rows) {
    const value = toNumber(row[key] as number | string | null);
    if (value === null) continue;
    const entry = sums.get(row.week_start_date) ?? { total: 0, count: 0 };
    entry.total += value;
    entry.count += 1;
    sums.set(row.week_start_date, entry);
  }
  return new Map([...sums].map(([week, { total, count }]) => [week, total / count]));
}

export function chartData<T extends { week_start_date: string }>(
  rows: T[],
  key: keyof T,
  league?: Map<string, number>
): WeeklyMetricPoint[] {
  return rows.map((row) => ({
    week_start_date: row.week_start_date,
    value: toNumber(row[key] as number | string | null),
    league: league ? (league.get(row.week_start_date) ?? null) : null,
  }));
}

/** True when at least one week has a value for the metric. */
export function hasWeeklyValues(points: WeeklyMetricPoint[]) {
  return points.some((point) => point.value !== null);
}

type DailyRuns = { game_date: string; games_played: number | null; runs_allowed: number | null };

/**
 * Runs allowed per game for each week, built from per-game rows. Used when the
 * weekly pitching table has no ERA yet. Weeks run 7 days from week_start_date.
 */
export function weeklyRunsAllowedPerGame(weeks: string[], games: DailyRuns[]): WeeklyMetricPoint[] {
  return weeks.map((week) => {
    const start = new Date(`${week}T00:00:00Z`);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 7);
    const endDate = end.toISOString().slice(0, 10);
    let runs = 0;
    let played = 0;
    for (const game of games) {
      if (game.game_date < week || game.game_date >= endDate || game.runs_allowed === null) continue;
      runs += game.runs_allowed;
      played += game.games_played ?? 1;
    }
    return { week_start_date: week, value: played ? runs / played : null, league: null };
  });
}
