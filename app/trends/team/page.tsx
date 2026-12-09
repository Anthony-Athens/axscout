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
import { createPageMetadata } from "@/lib/metadata";
import { createClient } from "@/lib/supabase/server";
import {
  chartData,
  leagueRank,
  num,
  signed,
  weeklyLeagueAverage,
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

function fixed(value: number | null | undefined, digits: number, dropLeadingZero = false) {
  if (value === null || value === undefined) return "--";
  const text = value.toFixed(digits);
  return dropLeadingZero ? text.replace(/^(-?)0\./, "$1.") : text;
}

function latestSeason<T extends { season: number }>(rows: T[]) {
  const season = Math.max(...rows.map((row) => row.season));
  return rows.filter((row) => row.season === season);
}

function perGame(total: number | null | undefined, games: number | null | undefined) {
  const t = num(total);
  const g = num(games);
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
  const r = num(recent);
  const s = num(season);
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
  const normalizedTeam = requestedTeam?.trim().toUpperCase() ?? DEFAULT_TEAM;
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
  const [leagueOffenseResult, leaguePitchingResult] = await Promise.all([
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
  ]);
  const leagueOffense = (leagueOffenseResult.data ?? []) as WeeklyOffense[];
  const leaguePitching = (leaguePitchingResult.data ?? []) as WeeklyPitching[];
  const offenseLeague = (key: keyof WeeklyOffense) => weeklyLeagueAverage(leagueOffense, key);
  const pitchingLeague = (key: keyof WeeklyPitching) => weeklyLeagueAverage(leaguePitching, key);

  // League pools for ranks.
  const pool = {
    winPct: seasonRows.map((row) => num(row.winning_percentage)),
    diff: seasonRows.map((row) => num(row.run_differential)),
    rsPerGame: seasonRows.map((row) => perGame(row.runs_scored, row.games_played)),
    raPerGame: seasonRows.map((row) => perGame(row.runs_allowed, row.games_played)),
    ops: offenseRows.map((row) => num(row.ops)),
    avg: offenseRows.map((row) => num(row.batting_average)),
    hr: offenseRows.map((row) => num(row.home_runs)),
    ev: offenseRows.map((row) => num(row.avg_exit_velocity)),
    era: pitchingRows.map((row) => num(row.era)),
    whip: pitchingRows.map((row) => num(row.whip)),
    k: pitchingRows.map((row) => num(row.strikeouts)),
    velo: pitchingRows.map((row) => num(row.avg_pitch_speed)),
    spin: pitchingRows.map((row) => num(row.avg_spin_rate)),
  };

  const seasonWinPct = num(season?.winning_percentage);
  const seasonRsPerGame = perGame(season?.runs_scored, season?.games_played);
  const seasonRaPerGame = perGame(season?.runs_allowed, season?.games_played);
  const seasonDiffPerGame = perGame(season?.run_differential, season?.games_played);
  const ops = num(offenseSeason?.ops);
  const era = num(pitchingSeason?.era);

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
              value: season ? `${season.wins}-${season.losses}` : "--",
              rank: leagueRank(pool.winPct, seasonWinPct),
              helperText: `Win % ${fixed(seasonWinPct, 3, true)}`,
            }}
            metrics={[
              {
                label: "Run differential",
                value: season ? signed(season.run_differential) : "--",
                rank: leagueRank(pool.diff, num(season?.run_differential)),
              },
              {
                label: "Last 14",
                value: rolling ? `${rolling.wins}-${rolling.losses}` : "--",
                delta: formDelta(rolling?.winning_percentage, seasonWinPct, 3, true, true),
              },
              {
                label: "Diff / game",
                value: seasonDiffPerGame === null ? "--" : signed(seasonDiffPerGame, 2),
                delta: formDelta(rolling?.run_differential_per_game, seasonDiffPerGame, 2),
              },
              {
                label: "Runs scored / allowed",
                value: season ? `${season.runs_scored} / ${season.runs_allowed}` : "--",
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
                value: fixed(num(offenseSeason?.batting_average), 3, true),
                rank: leagueRank(pool.avg, num(offenseSeason?.batting_average)),
              },
              {
                label: "Home runs",
                value: offenseSeason?.home_runs ?? "--",
                rank: leagueRank(pool.hr, num(offenseSeason?.home_runs)),
              },
              {
                label: "Runs / game",
                value: fixed(seasonRsPerGame, 2),
                rank: leagueRank(pool.rsPerGame, seasonRsPerGame),
                delta: formDelta(rolling?.runs_scored_per_game, seasonRsPerGame, 2),
              },
              {
                label: "Exit velocity",
                value: fixed(num(offenseSeason?.avg_exit_velocity), 1),
                unit: "mph",
                rank: leagueRank(pool.ev, num(offenseSeason?.avg_exit_velocity)),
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
                value: fixed(num(pitchingSeason?.whip), 2),
                rank: leagueRank(pool.whip, num(pitchingSeason?.whip), false),
              },
              {
                label: "Strikeouts",
                value: pitchingSeason?.strikeouts ?? "--",
                rank: leagueRank(pool.k, num(pitchingSeason?.strikeouts)),
              },
              {
                label: "Runs allowed / game",
                value: fixed(seasonRaPerGame, 2),
                rank: leagueRank(pool.raPerGame, seasonRaPerGame, false),
                delta: formDelta(rolling?.runs_allowed_per_game, seasonRaPerGame, 2, false),
              },
              {
                label: "Pitch speed",
                value: fixed(num(pitchingSeason?.avg_pitch_speed), 1),
                unit: "mph",
                rank: leagueRank(pool.velo, num(pitchingSeason?.avg_pitch_speed)),
              },
              {
                label: "Spin rate",
                value: fixed(num(pitchingSeason?.avg_spin_rate), 0),
                unit: "rpm",
                rank: leagueRank(pool.spin, num(pitchingSeason?.avg_spin_rate)),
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
          <WeeklyMetricChart
            title="ERA"
            series="pitching"
            data={chartData(pitching, "era", pitchingLeague("era"))}
            higherIsBetter={false}
            emptyLabel="Coming soon"
          />
          <WeeklyMetricChart
            title="WHIP"
            series="pitching"
            data={chartData(pitching, "whip", pitchingLeague("whip"))}
            higherIsBetter={false}
            emptyLabel="Coming soon"
          />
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
