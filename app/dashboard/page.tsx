import Link from "next/link";

import FavoriteTeamsOverview from "@/components/FavoriteTeamsOverview";
import PageHeader from "@/components/layout/PageHeader";
import TeamSeasonTable from "@/components/TeamSeasonTable";
import TeamSelector from "@/components/TeamSelector";
import TodaysGamesTable from "@/components/TodaysGamesTable";
import { ButtonLink } from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SectionCard from "@/components/ui/SectionCard";
import Stat from "@/components/ui/Stat";
import { createPageMetadata } from "@/lib/metadata";
import { createClient } from "@/lib/supabase/server";

export const metadata = createPageMetadata({
  title: "Dashboard",
  description:
    "Track MLB games, favorite teams, probable starters, data refreshes, and baseball intelligence from the AXScout dashboard.",
  path: "/dashboard",
});

type Supabase = Awaited<ReturnType<typeof createClient>>;

type Team = {
  id: number;
  abbreviation: string;
  name: string;
  league: string | null;
  division: string | null;
};

async function getLastSuccessfulRefresh(supabase: Supabase) {
  const { data, error } = await supabase
    .from("data_refresh_runs")
    .select("finished_at")
    .eq("status", "success")
    .order("finished_at", { ascending: false })
    .limit(1)
    .single();

  if (error || !data?.finished_at) {
    return null;
  }

  const finishedAt = new Date(data.finished_at);
  if (Number.isNaN(finishedAt.getTime())) {
    return null;
  }

  const ageHours = (Date.now() - finishedAt.getTime()) / 3_600_000;
  return {
    relative: formatAge(ageHours),
    absolute: finishedAt.toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "America/New_York",
    }),
    live: ageHours < 24,
  };
}

function formatAge(hours: number) {
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))}m ago`;
  if (hours < 48) return `${Math.round(hours)}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

async function getTrackedGamesCount(supabase: Supabase) {
  const { count, error } = await supabase
    .from("fact_games")
    .select("*", { count: "exact", head: true });

  return error || count === null ? 0 : count;
}

async function getModelAccuracy(supabase: Supabase) {
  const [total, correct] = await Promise.all([
    supabase
      .from("prediction_results")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("prediction_results")
      .select("*", { count: "exact", head: true })
      .eq("prediction_correct", true),
  ]);

  if (total.error || correct.error || !total.count) {
    return null;
  }

  return { scored: total.count, accuracy: (correct.count ?? 0) / total.count };
}

async function getTeamSeasonRows(supabase: Supabase) {
  const { data, error } = await supabase
    .from("agg_team_season")
    .select(
      "team_abbreviation, games_played, wins, losses, winning_percentage, runs_scored, runs_allowed, run_differential"
    )
    .order("winning_percentage", { ascending: false });

  return error || !data ? [] : data;
}

async function getTodaysGames(supabase: Supabase) {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from("fact_games")
    .select(`
      mlb_game_pk,
      game_date,
      home_score,
      away_score,
      status,
      home_probable_pitcher_mlb_id,
      home_probable_pitcher_name,
      away_probable_pitcher_mlb_id,
      away_probable_pitcher_name,
      home_team:dim_teams!fact_games_home_team_key_fkey(abbreviation),
      away_team:dim_teams!fact_games_away_team_key_fkey(abbreviation)
    `)
    .eq("game_date", today)
    .order("mlb_game_pk", { ascending: true });

  return error || !data ? [] : data;
}

async function getPersonalization(supabase: Supabase, userId: string) {
  const [{ data: teamsData }, { data: favoritesData }] = await Promise.all([
    supabase
      .from("teams")
      .select("id, abbreviation, name, league, division")
      .order("name"),
    supabase
      .from("user_favorite_teams")
      .select("team_id")
      .eq("user_id", userId),
  ]);

  const teams = (teamsData ?? []) as Team[];
  const favoriteTeamIds = (favoritesData ?? []).map((row) => Number(row.team_id));
  const favoriteTeams = teams.filter((team) => favoriteTeamIds.includes(team.id));
  const abbreviations = favoriteTeams.map((team) => team.abbreviation);

  if (!abbreviations.length) {
    return { teams, favoriteTeamIds, favoriteRows: [] };
  }

  const [{ data: seasonData }, { data: rollingData }] = await Promise.all([
    supabase
      .from("agg_team_season")
      .select(
        "team_abbreviation, games_played, wins, losses, winning_percentage, runs_scored, runs_allowed, run_differential"
      )
      .in("team_abbreviation", abbreviations),
    supabase
      .from("agg_team_rolling_14")
      .select(
        "team_abbreviation, games_played, wins, losses, winning_percentage, runs_scored_per_game, runs_allowed_per_game, run_differential_per_game"
      )
      .in("team_abbreviation", abbreviations),
  ]);

  const favoriteRows = favoriteTeams.map((team) => {
    const season = seasonData?.find(
      (row) => row.team_abbreviation === team.abbreviation
    );
    const rolling = rollingData?.find(
      (row) => row.team_abbreviation === team.abbreviation
    );

    return {
      team_abbreviation: team.abbreviation,
      games_played: season?.games_played ?? 0,
      wins: season?.wins ?? 0,
      losses: season?.losses ?? 0,
      winning_percentage: season?.winning_percentage ?? null,
      runs_scored: season?.runs_scored ?? 0,
      runs_allowed: season?.runs_allowed ?? 0,
      run_differential: season?.run_differential ?? 0,
      rolling_14: rolling ?? null,
    };
  });

  return { teams, favoriteTeamIds, favoriteRows };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    lastRefresh,
    trackedGamesCount,
    modelAccuracy,
    teamSeasonRows,
    todaysGames,
  ] = await Promise.all([
    getLastSuccessfulRefresh(supabase),
    getTrackedGamesCount(supabase),
    getModelAccuracy(supabase),
    getTeamSeasonRows(supabase),
    getTodaysGames(supabase),
  ]);

  const personalization = user
    ? await getPersonalization(supabase, user.id)
    : null;
  const favoriteCount = personalization?.favoriteTeamIds.length ?? 0;

  return (
    <div>
      <PageHeader
        label="Dashboard"
        title="Your MLB Command Center"
        description="Today's slate, model performance, and season standings in one place."
        responsive
      />

      <Card
        padding="sm"
        className="grid grid-cols-2 gap-x-4 gap-y-5 sm:p-5 lg:grid-cols-4 lg:divide-x lg:divide-border lg:[&>*]:pl-5 lg:[&>*:first-child]:pl-0"
      >
        <Stat
          label="Last refresh"
          value={
            <span className="inline-flex items-center gap-2">
              {lastRefresh?.live && (
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-positive opacity-60" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-positive" />
                </span>
              )}
              {lastRefresh?.relative ?? "--"}
            </span>
          }
          helperText={
            lastRefresh
              ? `${lastRefresh.live ? "Live · " : "Stale · "}${lastRefresh.absolute}`
              : "Awaiting data refresh"
          }
        />
        <Stat
          label="Tracked games"
          value={trackedGamesCount.toLocaleString("en-US")}
          helperText="Loaded from warehouse"
        />
        <Stat
          label="Model accuracy"
          value={modelAccuracy ? `${Math.round(modelAccuracy.accuracy * 100)}%` : "--"}
          helperText={
            modelAccuracy ? (
              <Link href="/predictions" className="hover:text-accent">
                {modelAccuracy.scored.toLocaleString("en-US")} games scored →
              </Link>
            ) : (
              "No scored predictions yet"
            )
          }
        />
        <Stat
          label="Favorite teams"
          value={user ? favoriteCount : "--"}
          helperText={
            user ? (
              "Saved to your account"
            ) : (
              <Link href="/login" className="text-accent hover:text-accent/80">
                Log in to save teams
              </Link>
            )
          }
        />
      </Card>

      <div className="mt-6">
        <SectionCard
          title="Today's Games"
          description={`${todaysGames.length} game${todaysGames.length === 1 ? "" : "s"} on today's slate.`}
          action={
            <ButtonLink href="/predictions" variant="secondary" size="sm">
              Predictions →
            </ButtonLink>
          }
        >
          <TodaysGamesTable games={todaysGames} />
        </SectionCard>
      </div>

      {user && personalization && (
        <div className="mt-8">
          <SectionCard
            title="My Teams"
            description="Season and recent form for your favorite teams."
          >
            <FavoriteTeamsOverview teams={personalization.favoriteRows} />
          </SectionCard>
        </div>
      )}

      <div className="mt-8">
        <SectionCard
          title="Team Season Overview"
          description="Season-to-date records and run production. Filter by league or division."
        >
          <TeamSeasonTable rows={teamSeasonRows} />
        </SectionCard>
      </div>

      {user && personalization && (
        <div className="mt-8">
          <SectionCard
            title="Select Favorite Teams"
            description="Select the teams you want to follow on your dashboard."
          >
            <TeamSelector
              teams={personalization.teams}
              favoriteTeamIds={personalization.favoriteTeamIds}
              isLoggedIn
            />
          </SectionCard>
        </div>
      )}
    </div>
  );
}
