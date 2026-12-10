import WeeklyMetricChart from "@/components/charts/WeeklyMetricChart";
import PageHeader from "@/components/layout/PageHeader";
import PlayerTrendsFilter, {
  type PlayerFilterOption,
} from "@/components/PlayerTrendsFilter";
import MetricPanel, { type PanelMetric } from "@/components/trends/MetricPanel";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import type { StatDelta } from "@/components/ui/Stat";
import TeamChip from "@/components/ui/TeamChip";
import { createPageMetadata } from "@/lib/metadata";
import { createClient } from "@/lib/supabase/server";
import { MISSING, num as formatNum, rate, signed, toNumber, type Numberish } from "@/lib/format";
import { chartData, leagueRank, weeklyLeagueAverage } from "@/lib/trends";

export const metadata = createPageMetadata({
  title: "Player Trends",
  description:
    "Explore MLB player trends, offensive metrics, pitching metrics, Statcast indicators, and player performance insights.",
  path: "/trends/individual",
});

const PLAYER_PAGE_SIZE = 1000;

type OffenseSeason = {
  season: number;
  plate_appearances: number | null;
  batting_average: number | null;
  obp: number | null;
  slg: number | null;
  ops: number | null;
  home_runs: number | null;
  avg_exit_velocity: number | null;
};

type PitchingSeason = {
  season: number;
  batters_faced: number | null;
  strikeouts: number | null;
  walks: number | null;
  hits_allowed: number | null;
  home_runs_allowed: number | null;
  avg_pitch_speed: number | null;
  avg_spin_rate: number | null;
  era: number | null;
  whip: number | null;
};

type OffenseWeekly = {
  week_start_date: string;
  batting_average: number | null;
  ops: number | null;
  home_runs: number | null;
  avg_exit_velocity: number | null;
};

type PitchingWeekly = {
  week_start_date: string;
  strikeouts: number | null;
  walks: number | null;
  home_runs_allowed: number | null;
  avg_pitch_speed: number | null;
  avg_spin_rate: number | null;
};

type TeamOffenseWeekly = {
  week_start_date: string;
  batting_average: number | null;
  ops: number | null;
  avg_exit_velocity: number | null;
};

type TeamPitchingWeekly = {
  week_start_date: string;
  avg_pitch_speed: number | null;
  avg_spin_rate: number | null;
};

function fixed(value: Numberish, digits: number, dropLeadingZero = false) {
  return dropLeadingZero ? rate(value, digits) : formatNum(value, digits);
}

/** Latest week minus season value. */
function weekDelta(
  weekly: Array<{ value: number | null }>,
  season: Numberish,
  digits: number,
  higherIsBetter = true,
  dropLeadingZero = false
): StatDelta | undefined {
  const latest = [...weekly].reverse().find((point) => point.value !== null)?.value ?? null;
  const base = toNumber(season);
  if (latest === null || base === null) return undefined;
  const diff = latest - base;
  const label = signed(diff, digits);
  return {
    label: `${dropLeadingZero ? label.replace(/^([+-]?)0\./, "$1.") : label} last wk`,
    direction: Math.abs(diff) < 10 ** -digits / 2 ? "flat" : diff > 0 ? "up" : "down",
    higherIsBetter,
  };
}

/**
 * Ranks compare a player with regulars, not with call-ups who have a handful
 * of plate appearances. A player qualifies with at least this share of the
 * season's leading workload, so the bar scales from April to September:
 * hitters need 40% of the PA leader's plate appearances (about 300 PA over a
 * full season), pitchers 25% of the leader's batters faced (about 50 innings,
 * which keeps regular relievers in).
 */
const OFFENSE_QUALIFY_SHARE = 0.4;
const PITCHING_QUALIFY_SHARE = 0.25;

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** Qualified players for one season, plus the workload needed to qualify. */
async function qualifiedPool<T>(
  supabase: Supabase,
  table: "agg_player_offense_season" | "agg_player_pitching_season",
  workloadColumn: "plate_appearances" | "batters_faced",
  season: number,
  share: number,
  columns: string
): Promise<{ rows: T[]; minimum: number } | null> {
  const { data: leader } = await supabase
    .from(table)
    .select(workloadColumn)
    .eq("season", season)
    .not("mlb_player_id", "is", null)
    .order(workloadColumn, { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle();
  const most = toNumber((leader as Record<string, Numberish> | null)?.[workloadColumn]);
  if (!most) return null;
  const minimum = Math.max(Math.ceil(most * share), 1);
  const { data, error } = await supabase
    .from(table)
    .select(columns)
    .eq("season", season)
    .not("mlb_player_id", "is", null)
    .gte(workloadColumn, minimum)
    .limit(1000);
  if (error) return null;
  return { rows: (data ?? []) as T[], minimum };
}

function qualifyNote(minimum: number | undefined, qualified: boolean, unit: string, group: string) {
  if (minimum === undefined) return undefined;
  return qualified
    ? `Ranks among ${group} with ${minimum}+ ${unit} (1st = best).`
    : `Below the ${minimum} ${unit} needed for league ranks.`;
}

function handedness(bats: string | null | undefined, throws: string | null | undefined) {
  if (!bats && !throws) return null;
  return `B/T ${bats ?? "?"}/${throws ?? "?"}`;
}

export default async function IndividualTrendsPage({
  searchParams,
}: {
  searchParams: Promise<{ playerId?: string | string[] }>;
}) {
  const supabase = await createClient();
  const players: PlayerFilterOption[] = [];
  let offset = 0;

  while (true) {
    const { data } = await supabase
      .from("dim_players")
      .select(
        "player_key, mlb_player_id, full_name, current_team_abbreviation, primary_position"
      )
      .not("mlb_player_id", "is", null)
      .order("full_name")
      .order("mlb_player_id")
      .range(offset, offset + PLAYER_PAGE_SIZE - 1);
    const page = (data ?? []).filter(
      (player): player is PlayerFilterOption =>
        typeof player.mlb_player_id === "number" &&
        typeof player.full_name === "string" &&
        player.full_name.trim().length > 0
    );
    players.push(...page);

    if (!data || data.length < PLAYER_PAGE_SIZE) {
      break;
    }
    offset += PLAYER_PAGE_SIZE;
  }

  const query = await searchParams;
  const rawPlayerId = Array.isArray(query.playerId)
    ? query.playerId[0]
    : query.playerId;
  const requestedPlayerId = rawPlayerId ? Number(rawPlayerId) : null;
  const requestedPlayer = Number.isInteger(requestedPlayerId)
    ? players.find((player) => player.mlb_player_id === requestedPlayerId)
    : undefined;

  const [defaultOffenseResult, defaultPitchingResult] = await Promise.all([
    supabase
      .from("agg_player_offense_season")
      .select("mlb_player_id")
      .not("mlb_player_id", "is", null)
      .order("season", { ascending: false })
      .order("plate_appearances", { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("agg_player_pitching_season")
      .select("mlb_player_id")
      .not("mlb_player_id", "is", null)
      .order("season", { ascending: false })
      .order("batters_faced", { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle(),
  ]);
  const defaultPlayerIds = [
    defaultOffenseResult.data?.mlb_player_id,
    defaultPitchingResult.data?.mlb_player_id,
  ];
  const selectedPlayer =
    requestedPlayer ??
    players.find((player) => defaultPlayerIds.includes(player.mlb_player_id)) ??
    players[0];

  if (!selectedPlayer) {
    return (
      <div>
        <PageHeader
          label="Player Trends"
          title="MLB Player Trends"
          description="Year-to-date performance and weekly Statcast trends."
        />
        <EmptyState
          title="No players available"
          description="Player trends will appear after the player warehouse is populated."
        />
      </div>
    );
  }

  const playerId = selectedPlayer.mlb_player_id;
  const [offenseSeasonResult, pitchingSeasonResult, handednessResult] = await Promise.all([
    supabase
      .from("agg_player_offense_season")
      .select(
        "season, plate_appearances, batting_average, obp, slg, ops, home_runs, avg_exit_velocity"
      )
      .eq("mlb_player_id", playerId)
      .order("season", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("agg_player_pitching_season")
      .select(
        "season, batters_faced, strikeouts, walks, hits_allowed, home_runs_allowed, avg_pitch_speed, avg_spin_rate, era, whip"
      )
      .eq("mlb_player_id", playerId)
      .order("season", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("dim_players")
      .select("bats, throws")
      .eq("mlb_player_id", playerId)
      .maybeSingle(),
  ]);
  const offenseSeason = offenseSeasonResult.data as OffenseSeason | null;
  const pitchingSeason = pitchingSeasonResult.data as PitchingSeason | null;
  const hands = handednessResult.data as { bats: string | null; throws: string | null } | null;

  // League pools for ranks: qualified players in the same season.
  const [offensePool, pitchingPool] = await Promise.all([
    offenseSeason
      ? qualifiedPool<OffenseSeason>(
          supabase,
          "agg_player_offense_season",
          "plate_appearances",
          offenseSeason.season,
          OFFENSE_QUALIFY_SHARE,
          "season, plate_appearances, batting_average, obp, slg, ops, home_runs, avg_exit_velocity"
        )
      : null,
    pitchingSeason
      ? qualifiedPool<PitchingSeason>(
          supabase,
          "agg_player_pitching_season",
          "batters_faced",
          pitchingSeason.season,
          PITCHING_QUALIFY_SHARE,
          "season, batters_faced, strikeouts, avg_pitch_speed, avg_spin_rate, era, whip"
        )
      : null,
  ]);
  const offenseQualified =
    offensePool !== null && (toNumber(offenseSeason?.plate_appearances) ?? 0) >= offensePool.minimum;
  const pitchingQualified =
    pitchingPool !== null && (toNumber(pitchingSeason?.batters_faced) ?? 0) >= pitchingPool.minimum;
  const offenseRank = (key: keyof OffenseSeason, higherIsBetter = true) =>
    offenseQualified && offensePool
      ? leagueRank(offensePool.rows.map((row) => toNumber(row[key])), toNumber(offenseSeason?.[key]), higherIsBetter)
      : undefined;
  const pitchingRank = (key: keyof PitchingSeason, higherIsBetter = true) =>
    pitchingQualified && pitchingPool
      ? leagueRank(pitchingPool.rows.map((row) => toNumber(row[key])), toNumber(pitchingSeason?.[key]), higherIsBetter)
      : undefined;

  let offenseWeeklyQuery = supabase
    .from("agg_player_offense_weekly")
    .select(
      "week_start_date, batting_average, ops, home_runs, avg_exit_velocity"
    )
    .eq("mlb_player_id", playerId);
  if (offenseSeason) {
    offenseWeeklyQuery = offenseWeeklyQuery.eq("season", offenseSeason.season);
  }

  let pitchingWeeklyQuery = supabase
    .from("agg_player_pitching_weekly")
    .select(
      "week_start_date, strikeouts, walks, home_runs_allowed, avg_pitch_speed, avg_spin_rate"
    )
    .eq("mlb_player_id", playerId);
  if (pitchingSeason) {
    pitchingWeeklyQuery = pitchingWeeklyQuery.eq("season", pitchingSeason.season);
  }

  const [offenseWeeklyResult, pitchingWeeklyResult] = await Promise.all([
    offenseWeeklyQuery.order("week_start_date", { ascending: false }).limit(12),
    pitchingWeeklyQuery.order("week_start_date", { ascending: false }).limit(12),
  ]);
  const offenseWeekly = (
    (offenseWeeklyResult.data ?? []) as OffenseWeekly[]
  ).reverse();
  const pitchingWeekly = (
    (pitchingWeeklyResult.data ?? []) as PitchingWeekly[]
  ).reverse();

  // League reference for rate stats: the mean of all teams' weekly values.
  // Counting stats (HR, K, BB) have no fair player-level reference here.
  const offenseWeeks = offenseWeekly.map((row) => row.week_start_date);
  const pitchingWeeks = pitchingWeekly.map((row) => row.week_start_date);
  const [leagueOffenseResult, leaguePitchingResult] = await Promise.all([
    offenseWeeks.length
      ? supabase
          .from("agg_team_offense_weekly")
          .select("week_start_date, batting_average, ops, avg_exit_velocity")
          .in("week_start_date", offenseWeeks)
          .limit(1000)
      : Promise.resolve({ data: [] }),
    pitchingWeeks.length
      ? supabase
          .from("agg_team_pitching_weekly")
          .select("week_start_date, avg_pitch_speed, avg_spin_rate")
          .in("week_start_date", pitchingWeeks)
          .limit(1000)
      : Promise.resolve({ data: [] }),
  ]);
  const leagueOffense = (leagueOffenseResult.data ?? []) as TeamOffenseWeekly[];
  const leaguePitching = (leaguePitchingResult.data ?? []) as TeamPitchingWeekly[];

  const opsSeries = chartData(offenseWeekly, "ops", weeklyLeagueAverage(leagueOffense, "ops"));
  const veloSeries = chartData(
    pitchingWeekly,
    "avg_pitch_speed",
    weeklyLeagueAverage(leaguePitching, "avg_pitch_speed")
  );

  const team = selectedPlayer.current_team_abbreviation;
  const handText = handedness(hands?.bats, hands?.throws);

  const offenseMetrics: PanelMetric[] = offenseSeason
    ? [
        { label: "Plate appearances", value: offenseSeason.plate_appearances ?? MISSING },
        {
          label: "Batting avg",
          value: fixed(offenseSeason.batting_average, 3, true),
          rank: offenseRank("batting_average"),
        },
        { label: "OBP", value: fixed(offenseSeason.obp, 3, true), rank: offenseRank("obp") },
        { label: "SLG", value: fixed(offenseSeason.slg, 3, true), rank: offenseRank("slg") },
        { label: "Home runs", value: offenseSeason.home_runs ?? MISSING, rank: offenseRank("home_runs") },
        {
          label: "Exit velocity",
          value: fixed(offenseSeason.avg_exit_velocity, 1),
          unit: "mph",
          rank: offenseRank("avg_exit_velocity"),
        },
      ]
    : [];

  const hasEra = toNumber(pitchingSeason?.era) !== null;
  const pitchingMetrics: PanelMetric[] = pitchingSeason
    ? [
        // Strikeouts is the lead metric when there's no ERA, so it isn't repeated here.
        ...(hasEra
          ? [{ label: "Strikeouts", value: pitchingSeason.strikeouts ?? MISSING, rank: pitchingRank("strikeouts") }]
          : []),
        { label: "WHIP", value: fixed(pitchingSeason.whip, 2), rank: pitchingRank("whip", false) },
        { label: "Batters faced", value: pitchingSeason.batters_faced ?? MISSING },
        { label: "Walks", value: pitchingSeason.walks ?? MISSING },
        { label: "Hits allowed", value: pitchingSeason.hits_allowed ?? MISSING },
        { label: "HR allowed", value: pitchingSeason.home_runs_allowed ?? MISSING },
        {
          label: "Pitch speed",
          value: fixed(pitchingSeason.avg_pitch_speed, 1),
          unit: "mph",
          rank: pitchingRank("avg_pitch_speed"),
          delta: weekDelta(veloSeries, pitchingSeason.avg_pitch_speed, 1),
        },
        {
          label: "Spin rate",
          value: fixed(pitchingSeason.avg_spin_rate, 0),
          unit: "rpm",
          rank: pitchingRank("avg_spin_rate"),
        },
      ]
    : [];

  return (
    <div>
      <PageHeader label="Player Trends" title="MLB Player Trends" responsive />

      <Card padding="none" className="mb-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6">
          <div className="min-w-0">
            <h2 className="text-2xl font-extrabold tracking-tight text-fg sm:text-3xl">
              {selectedPlayer.full_name}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {team ? <TeamChip abbreviation={team} showName /> : <Badge>Free agent</Badge>}
              {selectedPlayer.primary_position && <Badge>{selectedPlayer.primary_position}</Badge>}
              {handText && <Badge>{handText}</Badge>}
            </div>
          </div>
          <p className="text-xs tabular-nums text-fg-subtle">MLB ID {playerId}</p>
        </div>
        <div className="border-t border-border bg-surface-raised/40 p-4 sm:px-6">
          <PlayerTrendsFilter players={players} selectedPlayerId={playerId} />
        </div>
      </Card>

      <section aria-labelledby="season-heading">
        <h2 id="season-heading" className="sr-only">
          Season summary
        </h2>
        {offenseSeason || pitchingSeason ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {offenseSeason && (
              <MetricPanel
                title={`${offenseSeason.season} Offense`}
                description={qualifyNote(offensePool?.minimum, offenseQualified, "PA", "hitters")}
                tone="offense"
                lead={{
                  label: "OPS",
                  value: fixed(offenseSeason.ops, 3, true),
                  rank: offenseRank("ops"),
                  delta: weekDelta(opsSeries, offenseSeason.ops, 3, true, true),
                }}
                metrics={offenseMetrics}
              />
            )}
            {pitchingSeason && (
              <MetricPanel
                title={`${pitchingSeason.season} Pitching`}
                description={qualifyNote(pitchingPool?.minimum, pitchingQualified, "batters faced", "pitchers")}
                tone="pitching"
                lead={
                  hasEra
                    ? { label: "ERA", value: fixed(pitchingSeason.era, 2), rank: pitchingRank("era", false) }
                    : {
                        label: "Strikeouts",
                        value: pitchingSeason.strikeouts ?? MISSING,
                        rank: pitchingRank("strikeouts"),
                      }
                }
                metrics={pitchingMetrics}
              />
            )}
          </div>
        ) : (
          <EmptyState
            title="No season data"
            description="No season offense or pitching aggregate is available for this player."
          />
        )}
      </section>

      {offenseWeekly.length > 0 && (
        <section className="mt-10" aria-labelledby="offense-trends-heading">
          <div className="mb-5">
            <h2 id="offense-trends-heading" className="text-xl font-semibold text-fg">
              Weekly Offense Trends
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              Weekly batting results and quality of contact. Dashed lines show
              the league average for the same week.
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <WeeklyMetricChart title="OPS" series="offense" data={opsSeries} valueFormat="rate3" />
            <WeeklyMetricChart
              title="Batting Average"
              series="offense"
              data={chartData(offenseWeekly, "batting_average", weeklyLeagueAverage(leagueOffense, "batting_average"))}
              valueFormat="rate3"
            />
            <WeeklyMetricChart
              title="Home Runs"
              series="offense"
              data={chartData(offenseWeekly, "home_runs")}
              valueFormat="integer"
            />
            <WeeklyMetricChart
              title="Average Exit Velocity"
              series="offense"
              data={chartData(offenseWeekly, "avg_exit_velocity", weeklyLeagueAverage(leagueOffense, "avg_exit_velocity"))}
              valueFormat="decimal1"
              unit="mph"
            />
          </div>
        </section>
      )}

      {pitchingWeekly.length > 0 && (
        <section className="mt-10" aria-labelledby="pitching-trends-heading">
          <div className="mb-5">
            <h2 id="pitching-trends-heading" className="text-xl font-semibold text-fg">
              Weekly Pitching Trends
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              Weekly outcomes, velocity, and pitch characteristics.
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <WeeklyMetricChart
              title="Strikeouts"
              series="pitching"
              data={chartData(pitchingWeekly, "strikeouts")}
              valueFormat="integer"
            />
            <WeeklyMetricChart
              title="Walks"
              series="pitching"
              data={chartData(pitchingWeekly, "walks")}
              valueFormat="integer"
              higherIsBetter={false}
            />
            <WeeklyMetricChart
              title="Home Runs Allowed"
              series="pitching"
              data={chartData(pitchingWeekly, "home_runs_allowed")}
              valueFormat="integer"
              higherIsBetter={false}
            />
            <WeeklyMetricChart
              title="Average Pitch Speed"
              series="pitching"
              data={veloSeries}
              valueFormat="decimal1"
              unit="mph"
            />
            <WeeklyMetricChart
              title="Average Spin Rate"
              series="pitching"
              data={chartData(pitchingWeekly, "avg_spin_rate", weeklyLeagueAverage(leaguePitching, "avg_spin_rate"))}
              valueFormat="integer"
              unit="rpm"
            />
          </div>
        </section>
      )}

      {!offenseWeekly.length && !pitchingWeekly.length && (
        <div className="mt-10">
          <EmptyState
            title="No weekly trends"
            description="Weekly aggregates are not available for this player yet."
          />
        </div>
      )}
    </div>
  );
}
