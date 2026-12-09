/**
 * Static MLB team identity map used by <TeamChip>. Colors are each club's
 * primary and secondary brand colors; the chip shows both halves so teams
 * whose primary is a dark navy still read on the dark surface.
 *
 * League and division live here too (rather than in a query) so filters work
 * even when the teams table is sparsely populated.
 */
export type League = "AL" | "NL";
export type Division = "East" | "Central" | "West";

export type TeamIdentity = {
  abbreviation: string;
  name: string;
  league: League;
  division: Division;
  primary: string;
  secondary: string;
};

const TEAMS: TeamIdentity[] = [
  { abbreviation: "ARI", name: "Arizona Diamondbacks", league: "NL", division: "West", primary: "#a71930", secondary: "#e3d4ad" },
  { abbreviation: "ATH", name: "Athletics", league: "AL", division: "West", primary: "#003831", secondary: "#efb21e" },
  { abbreviation: "ATL", name: "Atlanta Braves", league: "NL", division: "East", primary: "#ce1141", secondary: "#13274f" },
  { abbreviation: "BAL", name: "Baltimore Orioles", league: "AL", division: "East", primary: "#df4601", secondary: "#000000" },
  { abbreviation: "BOS", name: "Boston Red Sox", league: "AL", division: "East", primary: "#bd3039", secondary: "#0c2340" },
  { abbreviation: "CHC", name: "Chicago Cubs", league: "NL", division: "Central", primary: "#0e3386", secondary: "#cc3433" },
  { abbreviation: "CWS", name: "Chicago White Sox", league: "AL", division: "Central", primary: "#27251f", secondary: "#c4ced4" },
  { abbreviation: "CIN", name: "Cincinnati Reds", league: "NL", division: "Central", primary: "#c6011f", secondary: "#000000" },
  { abbreviation: "CLE", name: "Cleveland Guardians", league: "AL", division: "Central", primary: "#00385d", secondary: "#e50022" },
  { abbreviation: "COL", name: "Colorado Rockies", league: "NL", division: "West", primary: "#333366", secondary: "#c4ced4" },
  { abbreviation: "DET", name: "Detroit Tigers", league: "AL", division: "Central", primary: "#0c2340", secondary: "#fa4616" },
  { abbreviation: "HOU", name: "Houston Astros", league: "AL", division: "West", primary: "#002d62", secondary: "#eb6e1f" },
  { abbreviation: "KC", name: "Kansas City Royals", league: "AL", division: "Central", primary: "#004687", secondary: "#bd9b60" },
  { abbreviation: "LAA", name: "Los Angeles Angels", league: "AL", division: "West", primary: "#ba0021", secondary: "#003263" },
  { abbreviation: "LAD", name: "Los Angeles Dodgers", league: "NL", division: "West", primary: "#005a9c", secondary: "#ef3e42" },
  { abbreviation: "MIA", name: "Miami Marlins", league: "NL", division: "East", primary: "#00a3e0", secondary: "#ef3340" },
  { abbreviation: "MIL", name: "Milwaukee Brewers", league: "NL", division: "Central", primary: "#12284b", secondary: "#ffc52f" },
  { abbreviation: "MIN", name: "Minnesota Twins", league: "AL", division: "Central", primary: "#002b5c", secondary: "#d31145" },
  { abbreviation: "NYM", name: "New York Mets", league: "NL", division: "East", primary: "#002d72", secondary: "#ff5910" },
  { abbreviation: "NYY", name: "New York Yankees", league: "AL", division: "East", primary: "#0c2340", secondary: "#c4ced4" },
  { abbreviation: "PHI", name: "Philadelphia Phillies", league: "NL", division: "East", primary: "#e81828", secondary: "#002d72" },
  { abbreviation: "PIT", name: "Pittsburgh Pirates", league: "NL", division: "Central", primary: "#27251f", secondary: "#fdb827" },
  { abbreviation: "SD", name: "San Diego Padres", league: "NL", division: "West", primary: "#2f241d", secondary: "#ffc425" },
  { abbreviation: "SF", name: "San Francisco Giants", league: "NL", division: "West", primary: "#fd5a1e", secondary: "#27251f" },
  { abbreviation: "SEA", name: "Seattle Mariners", league: "AL", division: "West", primary: "#0c2c56", secondary: "#c4ced4" },
  { abbreviation: "STL", name: "St. Louis Cardinals", league: "NL", division: "Central", primary: "#c41e3a", secondary: "#0c2340" },
  { abbreviation: "TB", name: "Tampa Bay Rays", league: "AL", division: "East", primary: "#092c5c", secondary: "#8fbce6" },
  { abbreviation: "TEX", name: "Texas Rangers", league: "AL", division: "West", primary: "#003278", secondary: "#c0111f" },
  { abbreviation: "TOR", name: "Toronto Blue Jays", league: "AL", division: "East", primary: "#134a8e", secondary: "#e8291c" },
  { abbreviation: "WSH", name: "Washington Nationals", league: "NL", division: "East", primary: "#ab0003", secondary: "#14225a" },
];

const ALIASES: Record<string, string> = {
  AZ: "ARI",
  OAK: "ATH",
  WSN: "WSH",
  CHW: "CWS",
  KCR: "KC",
  SDP: "SD",
  SFG: "SF",
  TBR: "TB",
};

const BY_ABBREVIATION = new Map(TEAMS.map((team) => [team.abbreviation, team]));

export function normalizeTeamAbbreviation(value: string | null | undefined) {
  const abbreviation = value?.trim().toUpperCase() ?? "";
  return ALIASES[abbreviation] ?? abbreviation;
}

export function getTeamIdentity(value: string | null | undefined): TeamIdentity | null {
  return BY_ABBREVIATION.get(normalizeTeamAbbreviation(value)) ?? null;
}

export const ALL_TEAMS: readonly TeamIdentity[] = TEAMS;
