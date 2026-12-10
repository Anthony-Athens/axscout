"use client";

import { useMemo, useState, type ReactNode } from "react";

import type { MatchupPitcher, MatchupTeam } from "@/lib/data/matchups";

type Props = {
  pitchers: MatchupPitcher[];
  opponentTeams: MatchupTeam[];
  seasons: number[];
  initialPitcherTeam: string;
  initialPitcherId: number;
  initialOpponentTeam: string;
  initialSeason: number;
};

const DEFAULT_PITCHER_NAME = "paul skenes";
const DEFAULT_PITCHER_TEAM = "PIT";
const DEFAULT_OPPONENT_TEAM = "CHC";

const selectClass =
  "block w-full min-w-0 max-w-full truncate rounded-lg border border-border-strong bg-surface-raised " +
  "px-3 py-2.5 font-normal text-fg focus:border-accent focus:outline-none focus:ring-2 " +
  "focus:ring-accent/30 disabled:bg-surface disabled:text-fg-subtle";

const fullRow = "md:col-span-2 lg:col-span-4 xl:col-span-5";

const normalizePitcherName = (name: string) => {
  const normalized = name.trim().toLowerCase().replace(/\s+/g, " ");
  if (!normalized.includes(",")) return normalized;
  const [last, first] = normalized.split(",").map((part) => part.trim());
  return `${first} ${last}`.trim();
};

const byWorkload = (a: MatchupPitcher, b: MatchupPitcher) => b.totalPitches - a.totalPitches;

const preferredPitcher = (pitchers: MatchupPitcher[]) =>
  [...pitchers]
    .sort(byWorkload)
    .find((pitcher) => normalizePitcherName(pitcher.playerName) === DEFAULT_PITCHER_NAME) ??
  [...pitchers].sort((a, b) => byWorkload(a, b) || a.playerName.localeCompare(b.playerName))[0];

const pitcherTeamsForSeason = (pitchers: MatchupPitcher[], season: number) => {
  const teams = new Map<string, string>();
  for (const pitcher of pitchers) {
    if (pitcher.season === season && pitcher.teamAbbreviation) {
      teams.set(pitcher.teamAbbreviation, pitcher.teamName ?? pitcher.teamAbbreviation);
    }
  }
  return [...teams]
    .map(([abbreviation, name]) => ({ abbreviation, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
};

const onTeam = (pitchers: MatchupPitcher[], team: string) =>
  team ? pitchers.filter((pitcher) => pitcher.teamAbbreviation === team) : pitchers;

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="min-w-0 space-y-1.5 text-sm font-semibold text-fg-muted">
      <span>{label}</span>
      {children}
    </label>
  );
}

export default function MatchupControls({
  pitchers,
  opponentTeams,
  seasons,
  initialPitcherTeam,
  initialPitcherId,
  initialOpponentTeam,
  initialSeason,
}: Props) {
  const [season, setSeason] = useState(initialSeason);
  const [pitcherTeam, setPitcherTeam] = useState(initialPitcherTeam);
  const [pitcherId, setPitcherId] = useState(initialPitcherId);
  const [opponentTeam, setOpponentTeam] = useState(initialOpponentTeam);

  const pitcherTeams = useMemo(() => pitcherTeamsForSeason(pitchers, season), [pitchers, season]);
  const seasonPitchers = useMemo(
    () => pitchers.filter((pitcher) => pitcher.season === season),
    [pitchers, season]
  );
  const filteredPitchers = onTeam(seasonPitchers, pitcherTeam);
  const seasonOpponentTeams = opponentTeams.filter((team) => team.season === season);

  const changePitcherTeam = (nextTeam: string) => {
    setPitcherTeam(nextTeam);
    const candidates = onTeam(seasonPitchers, nextTeam);
    if (!candidates.some((pitcher) => pitcher.mlbPlayerId === pitcherId)) {
      setPitcherId(preferredPitcher(candidates)?.mlbPlayerId ?? 0);
    }
  };

  const changeSeason = (nextSeason: number) => {
    setSeason(nextSeason);

    const nextSeasonPitchers = pitchers.filter((pitcher) => pitcher.season === nextSeason);
    const nextPitcherTeams = pitcherTeamsForSeason(pitchers, nextSeason);
    const nextTeam = nextPitcherTeams.some((team) => team.abbreviation === pitcherTeam)
      ? pitcherTeam
      : (nextPitcherTeams.find((team) => team.abbreviation === DEFAULT_PITCHER_TEAM)?.abbreviation ??
        nextPitcherTeams[0]?.abbreviation ??
        "");
    setPitcherTeam(nextTeam);

    const nextCandidates = onTeam(nextSeasonPitchers, nextTeam);
    const nextPitcher =
      nextCandidates.find((pitcher) => pitcher.mlbPlayerId === pitcherId) ?? preferredPitcher(nextCandidates);
    setPitcherId(nextPitcher?.mlbPlayerId ?? 0);

    const nextOpponents = opponentTeams.filter((team) => team.season === nextSeason);
    if (!nextOpponents.some((team) => team.teamAbbreviation === opponentTeam)) {
      setOpponentTeam(
        nextOpponents.find((team) => team.teamAbbreviation === DEFAULT_OPPONENT_TEAM)?.teamAbbreviation ??
          nextOpponents[0]?.teamAbbreviation ??
          ""
      );
    }
  };

  return (
    <form
      className="grid w-full min-w-0 gap-4 rounded-card border border-border bg-surface p-4 shadow-card sm:p-5 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5"
      aria-label="Matchup controls"
    >
      <p className={`text-sm leading-6 text-fg-subtle ${fullRow}`}>
        Select a pitcher team first to narrow the pitcher list.
      </p>

      <Field label="Pitcher Team">
        {pitcherTeams.length ? (
          <select
            name="pitcherTeam"
            value={pitcherTeam}
            onChange={(event) => changePitcherTeam(event.target.value)}
            className={selectClass}
          >
            {pitcherTeams.map((team) => (
              <option key={team.abbreviation} value={team.abbreviation}>
                {team.name} ({team.abbreviation})
              </option>
            ))}
          </select>
        ) : (
          <select disabled className={selectClass}>
            <option>Team data unavailable</option>
          </select>
        )}
      </Field>

      <Field label="Pitcher">
        <select
          name="pitcherId"
          value={pitcherId}
          onChange={(event) => setPitcherId(Number(event.target.value))}
          disabled={!filteredPitchers.length}
          className={selectClass}
        >
          {filteredPitchers.length ? (
            filteredPitchers.map((pitcher) => (
              <option key={pitcher.mlbPlayerId} value={pitcher.mlbPlayerId}>
                {pitcher.playerName} · {pitcher.primaryArchetypeName}
              </option>
            ))
          ) : (
            <option value={0}>No pitchers available</option>
          )}
        </select>
      </Field>

      <Field label="Opponent Team">
        <select
          name="team"
          value={opponentTeam}
          onChange={(event) => setOpponentTeam(event.target.value)}
          className={selectClass}
        >
          {seasonOpponentTeams.map((team) => (
            <option key={team.teamAbbreviation} value={team.teamAbbreviation}>
              {team.teamName} ({team.teamAbbreviation})
            </option>
          ))}
        </select>
      </Field>

      <Field label="Season">
        <select
          name="season"
          value={season}
          onChange={(event) => changeSeason(Number(event.target.value))}
          className={selectClass}
        >
          {seasons.map((availableSeason) => (
            <option key={availableSeason} value={availableSeason}>
              {availableSeason}
            </option>
          ))}
        </select>
      </Field>

      <button
        disabled={!filteredPitchers.length || !seasonOpponentTeams.length}
        className="w-full self-end rounded-lg bg-accent-strong px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        Update Matchup
      </button>

      {!filteredPitchers.length ? (
        <p className={`text-sm text-warning ${fullRow}`}>
          No pitchers with archetype data are available for this team yet.
        </p>
      ) : null}
    </form>
  );
}
