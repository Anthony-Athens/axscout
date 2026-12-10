import WeeklyMetricChart from "@/components/charts/WeeklyMetricChart";
import PageHeader from "@/components/layout/PageHeader";
import RecentTeamGamesTable, {
  type RecentTeamGame,
} from "@/components/RecentTeamGamesTable";
import TeamTrendsFilter, {
  type TeamFilterOption,
} from "@/components/TeamTrendsFilter";
import MetricPanel from "@/components/trends/MetricPanel";
import type { StatDelta } from "@/components/ui/Stat";
import SectionCard from "@/components/ui/SectionCard";
import TeamChip from "@/components/ui/TeamChip";
import { getFavoriteTeamAbbreviations } from "@/lib/favorite-team";
import { MISSING, num as formatNum, rate, signed, toNumber, type Numberish } from "@/lib/format";
import { createPageMetadata } from "@/lib/metadata";
import { createClient } from "@/lib/supabase/server";
import {
  chartData,
  hasWeeklyValues,
  leagueRank,
  weeklyLeagueAverage,
  weeklyRunsAllowedPerGame,
} from "@/lib/trends";

export const metadata = createPageMetadata({
  title: "Team Trends",
  description:
    "Analyze MLB team performance, season metrics, rolling form, offensive trends, pitching trends, and Statcast-powered team insights.",
  path: "/trends/team",
});

const DEFAULT_TEAM = "PIT";

type SeasonRow = {
  team_abbreviation: string;
  games_played: number | null;
  wins: number;
  losses: number;
  winning_percentage: number | null;
  runs_scored: number;
  runs_allowed: number;
  run_differential: number;
};

type RollingMetrics = {
  games_played: number | null;
  wins: number;
  losses: number;
  winning_percentage: number | null;
  runs_scored_per_game: number | null;
  runs_allowed_per_game: number | null;
  run_differential_per_game: number | null;
};

type OffenseSeasonRow = {
  season: number;
  team_abbreviation: string;
  batting_average: number | null;
  ops: number | null;
  home_runs: number | null;
  runs: number | null;
  avg_exit_velocity: number | null;
};

type PitchingSeasonRow = {
  season: number;
  team_abbreviation: string;
  era: number | null;
  whip: number | null;
  strikeouts: number | null;
  avg_pitch_speed: number | null;
  avg_spin_rate: number | null;
};

type WeeklyOffense = {
  week_start_date: string;
  batting_average: number | null;
  ops: number | null;
  home_runs: number | null;
  avg_exit_velocity: number | null;
};

type WeeklyPitching = {
  week_start_date: string;
  strikeouts: number | null;
  avg_pitch_speed: number | null;
  avg_spin_rate: number | null;
  era: number | null;
  whip: number | null;
};

function fixed(value: Numberish, digits: number, dropLeadingZero = false) {
  return dropLeadingZero ? rate(value, digits) : formatNum(value, digits);
}

function latestSeason<T extends { season: number }>(rows: T[]) {
  const season = Math.max(...rows.map((row) => row.season));
  return rows.filter((row) => row.season === season);
}

function perGame(total: number | null | undefined, games: number | null | undefined) {
  const t = toNumber(total);
  const g = toNumber(games);
  return t === null || !g ? null : t / g;
}

/** Last-14 minus season delta for display under a metric. */
function formDelta(
  recent: number | null | undefined,
  season: number | null | undefined,
  digits: number,
  higherIsBetter = true,
  dropLeadingZero = false
): StatDelta | undefined {
  const r = toNumber(recent);
  const s = toNumber(season);
  if (r === null || s === null) return undefined;
  const diff = r - s;
  const label = signed(diff, digits);
  return {
    label: `${dropLeadingZero ? label.replace(/^([+-]?)0\./, "$1.") : label} L14`,
    direction: Math.abs(diff) < 10 ** -digits / 2 ? "flat" : diff > 0 ? "up" : "down",
    higherIsBetter,
  };
}

export default async function TeamTrendsPage({
  searchParams,
}: {
  searchParams: Promise<{ team?: string | string[] }>;
}) {
  const supabase = await createClient();
  const { data: teamsData } = await supabase
    .from("dim_teams")
    .select("team_key, abbreviation, name")
    .order("name");

  const teams = (teamsData ?? []) as TeamFilterOption[];
  const query = await searchParams;
  const requestedTeam = Array.isArray(query.team) ? query.team[0] : query.team;
  // No team in the URL: start on the signed-in user's first favorite team.
  const favorites = requestedTeam ? [] : await getFavoriteTeamAbbreviations();
  const normalizedTeam = requestedTeam?.trim().toUpperCase() ?? favorites[0] ?? DEFAULT_TEAM;
  const selectedTeam =
    teams.find((team) => team.abbreviation === normalizedTeam) ??
    teams.find((team) => team.abbreviation === DEFAULT_TEAM) ??
    teams[0];
  const selectedAbbreviation = selectedTeam?.abbreviation ?? DEFAULT_TEAM;

  const [
    seasonResult,
    rollingResult,
    recentGamesResult,
    offenseSeasonResult,
    pitchingSeasonResult,
    offenseResult,
    pitchingResult,
  ] = await Promise.all([
    supabase
      .from("agg_team_season")
      .select(
        "team_abbreviation, games_played, wins, losses, winning_percentage, runs_scored, runs_allowed, run_differential"
      ),
    supabase
      .from("agg_team_rolling_14")
      .select(
        "games_played, wins, losses, winning_percentage, runs_scored_per_game, runs_allowed_per_game, run_differential_per_game"
      )
      .eq("team_abbreviation", selectedAbbreviation)
      .maybeSingle(),
    supabase
      .from("agg_team_daily")
      .select(
        "mlb_game_pk, game_date, opponent_abbreviation, is_home, wins, losses, runs_scored, runs_allowed, run_differential"
      )
      .eq("team_abbreviation", selectedAbbreviation)
      .order("game_date", { ascending: false })
      .order("mlb_game_pk", { ascending: false })
      .limit(10),
    supabase
      .from("agg_team_offense_season")
      .select("season, team_abbreviation, batting_average, ops, home_runs, runs, avg_exit_velocity")
      .order("season", { ascending: false })
      .limit(200),
    supabase
      .from("agg_team_pitching_season")
      .select("season, team_abbreviation, era, whip, strikeouts, avg_pitch_speed, avg_spin_rate")
      .order("season", { ascending: false })
      .limit(200),
    supabase
      .from("agg_team_offense_weekly")
      .select(
        "week_start_date, batting_average, ops, home_runs, avg_exit_velocity"
      )
      .eq("team_abbreviation", selectedAbbreviation)
      .order("week_start_date", { ascending: false })
      .limit(12),
    supabase
      .from("agg_team_pitching_weekly")
      .select(
        "week_start_date, strikeouts, avg_pitch_speed, avg_spin_rate, era, whip"
      )
      .eq("team_abbreviation", selectedAbbreviation)
      .order("week_start_date", { ascending: false })
      .limit(12),
  ]);

  const seasonRows = (seasonResult.data ?? []) as SeasonRow[];
  const season = seasonRows.find((row) => row.team_abbreviation === selectedAbbreviation) ?? null;
  const rolling = rollingResult.data as RollingMetrics | null;
  const recentGames = (recentGamesResult.data ?? []) as RecentTeamGame[];
  const offenseRows = latestSeason((offenseSeasonResult.data ?? []) as OffenseSeasonRow[]);
  const pitchingRows = latestSeason((pitchingSeasonResult.data ?? []) as PitchingSeasonRow[]);
  const offenseSeason = offenseRows.find((row) => row.team_abbreviation === selectedAbbreviation) ?? null;
  const pitchingSeason = pitchingRows.find((row) => row.team_abbreviation === selectedAbbreviation) ?? null;
  const offense = ((offenseResult.data ?? []) as WeeklyOffense[]).reverse();
  const pitching = ((pitchingResult.data ?? []) as WeeklyPitching[]).reverse();
  const selectedName = selectedTeam?.name ?? selectedAbbreviation;

  // League averages for the same weeks shown in the charts.
  const offenseWeeks = offense.map((row) => row.week_start_date);
  const pitchingWeeks = pitching.map((row) => row.week_start_date);
  const [leagueOffenseResult, leaguePitchingResult, pitchingGamesResult] = await Promise.all([
    offenseWeeks.length
      ? supabase
          .from("agg_team_offense_weekly")
          .select("week_start_date, batting_average, ops, home_runs, avg_exit_velocity")
          .in("week_start_date", offenseWeeks)
          .limit(1000)
      : Promise.resolve({ data: [] }),
    pitchingWeeks.length
      ? supabase
          .from("agg_team_pitching_weekly")
          .select("week_start_date, strikeouts, avg_pitch_speed, avg_spin_rate, era, whip")
          .in("week_start_date", pitchingWeeks)
          .limit(1000)
      : Promise.resolve({ data: [] }),
    // Per-game runs allowed, for a weekly fallback while weekly ERA isn't loaded.
    pitchingWeeks.length
      ? supabase
          .from("agg_team_daily")
          .select("game_date, games_played, runs_allowed")
          .eq("team_abbreviation", selectedAbbreviation)
          .gte("game_date", pitchingWeeks[0])
          .order("game_date", { ascending: true })
          .limit(200)
      : Promise.resolve({ data: [] }),
  ]);
  const leagueOffense = (leagueOffenseResult.data ?? []) as WeeklyOffense[];
  const leaguePitching = (leaguePitchingResult.data ?? []) as WeeklyPitching[];
  const offenseLeague = (key: keyof WeeklyOffense) => weeklyLeagueAverage(leagueOffense, key);
  const pitchingLeague = (key: keyof WeeklyPitching) => weeklyLeagueAverage(leaguePitching, key);

  // Weekly ERA and WHIP come from official MLB summaries. If a team's weeks
  // have none yet, show runs allowed per game (from game results) in ERA's
  // place and leave WHIP out, instead of showing "Coming soon" tiles.
  const eraChart = chartData(pitching, "era", pitchingLeague("era"));
  const whipChart = chartData(pitching, "whip", pitchingLeague("whip"));
  const hasWeeklyEra = hasWeeklyValues(eraChart);
  const hasWeeklyWhip = hasWeeklyValues(whipChart);
  const runsAllowedChart = hasWeeklyEra
    ? []
    : weeklyRunsAllowedPerGame(
        pitchingWeeks,
        (pitchingGamesResult.data ?? []) as { game_date: string; games_played: number | null; runs_allowed: number | null }[]
      );

  // League pools for ranks.
  const pool = {
    winPct: seasonRows.map((row) => toNumber(row.winning_percentage)),
    diff: seasonRows.map((row) => toNumber(row.run_differential)),
    rsPerGame: seasonRows.map((row) => perGame(row.runs_scored, row.games_played)),
    raPerGame: seasonRows.map((row) => perGame(row.runs_allowed, row.games_played)),
    ops: offenseRows.map((row) => toNumber(row.ops)),
    avg: offenseRows.map((row) => toNumber(row.batting_average)),
    hr: offenseRows.map((row) => toNumber(row.home_runs)),
    ev: offenseRows.map((row) => toNumber(row.avg_exit_velocity)),
    era: pitchingRows.map((row) => toNumber(row.era)),
    whip: pitchingRows.map((row) => toNumber(row.whip)),
    k: pitchingRows.map((row) => toNumber(row.strikeouts)),
    velo: pitchingRows.map((row) => toNumber(row.avg_pitch_speed)),
    spin: pitchingRows.map((row) => toNumber(row.avg_spin_rate)),
  };

  const seasonWinPct = toNumber(season?.winning_percentage);
  const seasonRsPerGame = perGame(season?.runs_scored, season?.games_played);
  const seasonRaPerGame = perGame(season?.runs_allowed, season?.games_played);
  const seasonDiffPerGame = perGame(season?.run_differential, season?.games_played);
  const ops = toNumber(offenseSeason?.ops);
  const era = toNumber(pitchingSeason?.era);

  return (
    <div>
      <PageHeader
        label="Team Trends"
        title="MLB Team Trends"
        description="Season performance, recent form, league ranks, and weekly Statcast trends."
        responsive
      />

      <div className="sticky top-16 z-30 -mx-4 mb-6 border-y border-border bg-bg/85 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-bg/70 sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TeamChip abbreviation={selectedAbbreviation} size="lg" bare showName className="text-lg" />
          <TeamTrendsFilter teams={teams} selectedTeam={selectedAbbreviation} />
        </div>
      </div>

      <section aria-labelledby="summary-heading">
        <h2 id="summary-heading" className="sr-only">
          {selectedName} summary
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          <MetricPanel
            title="Record"
            tone="neutral"
            lead={{
              label: "Season record",
              value: season ? `${season.wins}-${season.losses}` : MISSING,
              rank: leagueRank(pool.winPct, seasonWinPct),
              helperText: `Win % ${fixed(seasonWinPct, 3, true)}`,
            }}
            metrics={[
              {
                label: "Run differential",
                value: season ? (
                  <span
                    className={
                      season.run_differential > 0
                        ? "text-positive"
                        : season.run_differential < 0
                          ? "text-negative"
                          : undefined
                    }
                  >
                    {signed(season.run_differential)}
                  </span>
                ) : (
                  MISSING
                ),
                rank: leagueRank(pool.diff, toNumber(season?.run_differential)),
              },
              {
                label: "Last 14",
                value: rolling ? `${rolling.wins}-${rolling.losses}` : MISSING,
                delta: formDelta(rolling?.winning_percentage, seasonWinPct, 3, true, true),
              },
              {
                label: "Diff / game",
                value: seasonDiffPerGame === null ? MISSING : signed(seasonDiffPerGame, 2),
                delta: formDelta(rolling?.run_differential_per_game, seasonDiffPerGame, 2),
              },
              {
                label: "Runs scored / allowed",
                value: season ? `${season.runs_scored} / ${season.runs_allowed}` : MISSING,
              },
            ]}
          />

          <MetricPanel
            title="Offense"
            tone="offense"
            lead={{
              label: "OPS",
              value: fixed(ops, 3, true),
              rank: leagueRank(pool.ops, ops),
            }}
            metrics={[
              {
                label: "Batting avg",
                value: fixed(toNumber(offenseSeason?.batting_average), 3, true),
                rank: leagueRank(pool.avg, toNumber(offenseSeason?.batting_average)),
              },
              {
                label: "Home runs",
                value: offenseSeason?.home_runs ?? MISSING,
                rank: leagueRank(pool.hr, toNumber(offenseSeason?.home_runs)),
              },
              {
                label: "Runs / game",
                value: fixed(seasonRsPerGame, 2),
                rank: leagueRank(pool.rsPerGame, seasonRsPerGame),
                delta: formDelta(rolling?.runs_scored_per_game, seasonRsPerGame, 2),
              },
              {
                label: "Exit velocity",
                value: fixed(toNumber(offenseSeason?.avg_exit_velocity), 1),
                unit: "mph",
                rank: leagueRank(pool.ev, toNumber(offenseSeason?.avg_exit_velocity)),
              },
            ]}
          />

          <MetricPanel
            title="Pitching"
            tone="pitching"
            lead={{
              label: "ERA",
              value: fixed(era, 2),
              rank: leagueRank(pool.era, era, false),
            }}
            metrics={[
              {
                label: "WHIP",
                value: fixed(toNumber(pitchingSeason?.whip), 2),
                rank: leagueRank(pool.whip, toNumber(pitchingSeason?.whip), false),
              },
              {
                label: "Strikeouts",
                value: pitchingSeason?.strikeouts ?? MISSING,
                rank: leagueRank(pool.k, toNumber(pitchingSeason?.strikeouts)),
              },
              {
                label: "Runs allowed / game",
                value: fixed(seasonRaPerGame, 2),
                rank: leagueRank(pool.raPerGame, seasonRaPerGame, false),
                delta: formDelta(rolling?.runs_allowed_per_game, seasonRaPerGame, 2, false),
              },
              {
                label: "Pitch speed",
                value: fixed(toNumber(pitchingSeason?.avg_pitch_speed), 1),
                unit: "mph",
                rank: leagueRank(pool.velo, toNumber(pitchingSeason?.avg_pitch_speed)),
              },
              {
                label: "Spin rate",
                value: fixed(toNumber(pitchingSeason?.avg_spin_rate), 0),
                unit: "rpm",
                rank: leagueRank(pool.spin, toNumber(pitchingSeason?.avg_spin_rate)),
              },
            ]}
          />
        </div>
        <p className="mt-3 text-xs text-fg-subtle">
          Ranks are among all MLB teams (1st = best; lower is better for ERA,
          WHIP, and runs allowed). L14 deltas compare the last 14 games with
          the season rate.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="offense-trends-heading">
        <div className="mb-5">
          <h2 id="offense-trends-heading" className="text-xl font-semibold text-fg">
            Weekly Offensive Trends
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            Calendar-week movement against the league average for the same week.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <WeeklyMetricChart
            title="OPS"
            series="offense"
            data={chartData(offense, "ops", offenseLeague("ops"))}
            valueFormat="rate3"
          />
          <WeeklyMetricChart
            title="Batting Average"
            series="offense"
            data={chartData(offense, "batting_average", offenseLeague("batting_average"))}
            valueFormat="rate3"
          />
          <WeeklyMetricChart
            title="Home Runs"
            series="offense"
            data={chartData(offense, "home_runs", offenseLeague("home_runs"))}
            valueFormat="integer"
          />
          <WeeklyMetricChart
            title="Average Exit Velocity"
            series="offense"
            data={chartData(offense, "avg_exit_velocity", offenseLeague("avg_exit_velocity"))}
            valueFormat="decimal1"
            unit="mph"
          />
        </div>
      </section>

      <section className="mt-10" aria-labelledby="pitching-trends-heading">
        <div className="mb-5">
          <h2 id="pitching-trends-heading" className="text-xl font-semibold text-fg">
            Weekly Pitching Trends
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            Calendar-week pitching results and pitch quality against the league
            average.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {hasWeeklyEra ? (
            <WeeklyMetricChart title="ERA" series="pitching" data={eraChart} higherIsBetter={false} />
          ) : (
            <WeeklyMetricChart
              title="Runs Allowed / Game"
              series="pitching"
              data={runsAllowedChart}
              higherIsBetter={false}
            />
          )}
          {hasWeeklyWhip && (
            <WeeklyMetricChart title="WHIP" series="pitching" data={whipChart} higherIsBetter={false} />
          )}
          <WeeklyMetricChart
            title="Strikeouts"
            series="pitching"
            data={chartData(pitching, "strikeouts", pitchingLeague("strikeouts"))}
            valueFormat="integer"
          />
          <WeeklyMetricChart
            title="Average Pitch Speed"
            series="pitching"
            data={chartData(pitching, "avg_pitch_speed", pitchingLeague("avg_pitch_speed"))}
            valueFormat="decimal1"
            unit="mph"
          />
          <WeeklyMetricChart
            title="Average Spin Rate"
            series="pitching"
            data={chartData(pitching, "avg_spin_rate", pitchingLeague("avg_spin_rate"))}
            valueFormat="integer"
            unit="rpm"
          />
        </div>
      </section>

      <div className="mt-10">
        <SectionCard
          title="Recent Games"
          description={`Latest completed games for ${selectedName}.`}
        >
          <RecentTeamGamesTable games={recentGames} />
        </SectionCard>
      </div>
    </div>
  );
}
