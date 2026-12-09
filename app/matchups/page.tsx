import MatchupControls from "@/components/MatchupControls";
import BatterTable from "@/components/matchups/BatterTable";
import MatchupHero from "@/components/matchups/MatchupHero";
import MatchupIndicators from "@/components/matchups/MatchupIndicators";
import PitcherContextCard from "@/components/matchups/PitcherContextCard";
import TeamVsArchetypeCard from "@/components/matchups/TeamVsArchetypeCard";
import PageHeader from "@/components/layout/PageHeader";
import ArsenalTable from "@/components/pitchers/ArsenalTable";
import EmptyState from "@/components/ui/EmptyState";
import SectionCard from "@/components/ui/SectionCard";
import {
  getMatchupPitcherTeams,
  getPitcherMatchupContext,
  listMatchupPitchers,
  listMatchupTeams,
} from "@/lib/data/matchups";
import { getFavoriteTeamAbbreviations } from "@/lib/favorite-team";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Matchups",
  description: "Analyze how MLB teams and hitters perform against pitcher archetypes using AXScout’s Statcast-powered matchup intelligence.",
  path: "/matchups",
});

type Search = { pitcherTeam?: string | string[]; pitcherId?: string | string[]; team?: string | string[]; season?: string | string[] };

const DEFAULT_PITCHER_TEAM = "PIT";
const DEFAULT_PITCHER_NAME = "paul skenes";
const DEFAULT_OPPONENT = "CHC";

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const normalizePitcherName = (name: string) => {
  const normalized = name.trim().toLowerCase().replace(/\s+/g, " ");
  if (!normalized.includes(",")) return normalized;
  const [last, given] = normalized.split(",").map((part) => part.trim());
  return `${given} ${last}`.trim();
};

export default async function MatchupsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const [pitcherResult, teamResult] = await Promise.all([listMatchupPitchers(), listMatchupTeams()]);

  // Resolve the selection: requested value → sensible default → first available.
  const commonSeasons = [
    ...new Set(
      pitcherResult.data
        .map((pitcher) => pitcher.season)
        .filter((season) => teamResult.data.some((team) => team.season === season))
    ),
  ].sort((a, b) => b - a);
  const requestedSeason = Number(first(query.season));
  const selectedSeason = commonSeasons.includes(requestedSeason) ? requestedSeason : commonSeasons[0];
  const pitchers = pitcherResult.data.filter((pitcher) => pitcher.season === selectedSeason);
  const teams = teamResult.data.filter((team) => team.season === selectedSeason);

  const pitcherTeams = getMatchupPitcherTeams(pitchers);
  const requestedPitcherTeam = first(query.pitcherTeam)?.trim().toUpperCase();
  const requestedTeam = first(query.team)?.trim().toUpperCase();

  // Signed-in users with favorites start on their first favorite's pitchers,
  // facing their second favorite (if any) instead of PIT/Skenes vs CHC.
  const favorites = requestedPitcherTeam || requestedTeam ? [] : await getFavoriteTeamAbbreviations();
  const favoritePitcherTeam = favorites.find((abbreviation) =>
    pitcherTeams.some((team) => team.teamAbbreviation === abbreviation)
  );

  const selectedPitcherTeam =
    pitcherTeams.find((team) => team.teamAbbreviation === requestedPitcherTeam) ??
    pitcherTeams.find((team) => team.teamAbbreviation === favoritePitcherTeam) ??
    pitcherTeams.find((team) => team.teamAbbreviation === DEFAULT_PITCHER_TEAM) ??
    pitcherTeams[0];
  const teamPitchers = selectedPitcherTeam
    ? pitchers.filter((pitcher) => pitcher.teamAbbreviation === selectedPitcherTeam.teamAbbreviation)
    : pitchers;

  const requestedPitcherId = Number(first(query.pitcherId));
  const byWorkload = [...teamPitchers].sort((a, b) => b.totalPitches - a.totalPitches);
  const selectedPitcher =
    teamPitchers.find((pitcher) => pitcher.mlbPlayerId === requestedPitcherId) ??
    byWorkload.find((pitcher) => normalizePitcherName(pitcher.playerName) === DEFAULT_PITCHER_NAME) ??
    byWorkload[0] ??
    pitchers[0];

  const pitchingAbbreviation = selectedPitcherTeam?.teamAbbreviation;
  const favoriteOpponent = favorites.find(
    (abbreviation) =>
      abbreviation !== pitchingAbbreviation && teams.some((team) => team.teamAbbreviation === abbreviation)
  );
  const selectedTeam =
    teams.find((team) => team.teamAbbreviation === requestedTeam) ??
    teams.find((team) => team.teamAbbreviation === favoriteOpponent) ??
    (pitchingAbbreviation === DEFAULT_OPPONENT
      ? undefined
      : teams.find((team) => team.teamAbbreviation === DEFAULT_OPPONENT || team.teamName.toLowerCase() === "chicago cubs")) ??
    teams.find((team) => team.teamAbbreviation !== pitchingAbbreviation) ??
    teams[0];

  const contextResult =
    selectedPitcher && selectedTeam && selectedSeason
      ? await getPitcherMatchupContext(selectedPitcher.mlbPlayerId, selectedTeam.teamAbbreviation, selectedSeason)
      : null;
  const context = contextResult?.data;
  const loadError = pitcherResult.error ?? teamResult.error ?? contextResult?.error;
  const hasSelection = Boolean(pitchers.length && teams.length && selectedPitcher && selectedTeam && selectedSeason);

  return (
    <div className="min-w-0 space-y-5 sm:space-y-8">
      <PageHeader
        responsive
        label="Matchups"
        title="Archetype Matchups"
        description="Evaluate how an opposing lineup has performed against pitchers with similar arsenal and pitch-profile characteristics."
      />

      {hasSelection ? (
        <MatchupControls
          key={`${selectedSeason}-${selectedPitcherTeam?.teamAbbreviation ?? "all"}-${selectedPitcher!.mlbPlayerId}-${selectedTeam!.teamAbbreviation}`}
          pitchers={pitcherResult.data}
          opponentTeams={teamResult.data}
          seasons={commonSeasons}
          initialPitcherTeam={selectedPitcherTeam?.teamAbbreviation ?? ""}
          initialPitcherId={selectedPitcher!.mlbPlayerId}
          initialOpponentTeam={selectedTeam!.teamAbbreviation}
          initialSeason={selectedSeason!}
        />
      ) : (
        <EmptyState
          responsive
          icon="target"
          title="Archetype matchup data is not available yet"
          description="Run the archetype matchup pipeline to populate this view."
          action={{ label: "Browse pitchers", href: "/pitchers" }}
        />
      )}

      {context?.pitcher && selectedTeam && selectedSeason ? (
        <>
          <MatchupHero
            pitcher={context.pitcher}
            team={selectedTeam}
            performance={context.teamPerformance}
            season={selectedSeason}
          />

          <p className="rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-xs leading-5 text-fg-muted sm:text-sm">
            Results are against pitchers in the selected pitcher’s archetype, not against the individual pitcher.
          </p>

          <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] xl:gap-6">
            {/* Phones read top-down in `order`; desktop splits into two columns. */}
            <div className="contents xl:block xl:space-y-6">
              <div className="order-1 min-w-0">
                <PitcherContextCard pitcher={context.pitcher} season={selectedSeason} />
              </div>
              <div className="order-4 min-w-0">
                <SectionCard responsive title="Arsenal" description="Aggregated pitch characteristics for the selected profile window.">
                  {context.arsenal.length ? (
                    <ArsenalTable arsenal={context.arsenal} detail="compact" />
                  ) : (
                    <EmptyState responsive title="Pitch arsenal is unavailable" description="Run the pitcher archetype pipeline to populate arsenal rows." />
                  )}
                </SectionCard>
              </div>
            </div>

            <div className="contents xl:block xl:space-y-6">
              <div className="order-2 min-w-0">
                <TeamVsArchetypeCard
                  performance={context.teamPerformance}
                  teamName={selectedTeam.teamName}
                  archetypeName={context.pitcher.primaryArchetypeName}
                />
              </div>
              <div className="order-3 min-w-0">
                <MatchupIndicators batters={context.batters} />
              </div>
              <div className="order-5 min-w-0">
                <SectionCard
                  responsive
                  title="Selected Team Batters"
                  description="Sorted by OPS. Results are descriptive and depend on the available sample."
                >
                  {context.batters.length ? (
                    <BatterTable batters={context.batters} />
                  ) : (
                    <EmptyState
                      responsive
                      icon="users"
                      title="No batter rows meet the available sample"
                      description="Archetype matchup data is not available yet. Run the archetype matchup pipeline to populate this view."
                    />
                  )}
                </SectionCard>
              </div>
            </div>
          </div>
        </>
      ) : null}

      {context?.dataFreshness ? <p className="text-xs text-fg-subtle">Latest matchup data through {context.dataFreshness}.</p> : null}
      {loadError ? (
        <p role="alert" className="rounded-lg border border-negative/30 bg-negative/10 p-4 text-sm text-negative">
          Matchup data could not be loaded: {loadError}
        </p>
      ) : null}
    </div>
  );
}
