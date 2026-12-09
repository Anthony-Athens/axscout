import type { WeeklyMetricPoint } from "@/components/charts/WeeklyMetricChart";

/** Coerce a Supabase numeric (number or numeric string) to a finite number. */
export function num(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function ordinal(n: number) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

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
    const value = num(row[key]);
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
    value: num(row[key]),
    league: league ? (league.get(row.week_start_date) ?? null) : null,
  }));
}

export function signed(value: number, digits = 0) {
  const text = Math.abs(value).toFixed(digits);
  return value > 0 ? `+${text}` : value < 0 ? `-${text}` : text;
}
