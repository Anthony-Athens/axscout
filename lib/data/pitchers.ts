import "server-only";

import {
  archetypePitchMix,
  DEFAULT_MIN_PITCHES,
  parseSort,
  sortPitchers,
  type PitcherExplorerSearch,
  type PitcherSortKey,
} from "@/lib/pitcher-explorer";
import { createClient } from "@/lib/supabase/server";

export type PitcherProfile = {
  mlbPlayerId: number; fullName: string; throws: string | null;
  teamAbbreviation: string | null; teamName: string | null;
  season: number; periodStart: string; periodEnd: string; totalPitches: number;
  primaryPitchType: string | null; primaryPitchUsage: number | null;
  secondaryPitchType: string | null; fastballVelocity: number | null;
  overallWhiffRate: number | null; overallCswRate: number | null;
  overallXwobaAllowed: number | null; archetypeId: string | null;
  archetypeName: string | null; archetypeSlug: string | null;
  archetypeProbability: number | null; outlierScore: number | null;
  mapX: number | null; mapY: number | null; starterShare: number | null;
  featureVersion: string; modelVersion: string | null; refreshedAt: string;
};
export type PitchArsenalRow = {
  pitchType: string; pitchName: string | null; pitchCount: number;
  usageRate: number | null; avgVelocity: number | null; avgSpinRate: number | null;
  avgIvb: number | null; avgHorizontalBreak: number | null;
  whiffRate: number | null; cswRate: number | null; xwobaAllowed: number | null;
};
export type PitcherArchetype = {
  archetypeId: string; name: string; slug: string; shortDescription: string | null;
  season: number; modelVersion: string; pitcherCount: number;
  representativeMlbPlayerId: number | null; representativeName: string | null;
  silhouetteScore: number | null; featureVersion: string; features: ArchetypeFeature[];
};
export type ArchetypeFeature = {
  name: string; mean: number | null; stddev: number | null;
  leaguePercentile: number | null; importanceRank: number | null;
};
export type SimilarPitcher = {
  mlbPlayerId: number; fullName: string; similarityScore: number;
  featureDistance: number | null; sameArchetype: boolean | null;
  explanation: string | null; archetypeName: string | null;
};
export type DataResult<T> = { data: T; error: string | null };
export type PitcherMapPoint = {
  mlbPlayerId: number; fullName: string; season: number;
  mapX: number; mapY: number; archetypeId: string | null;
  archetypeName: string | null; primaryPitchType: string | null;
  fastballVelocity: number | null; overallWhiffRate: number | null;
  archetypeProbability: number | null; starterShare: number | null;
};
export type PitcherMapFilters = {
  seasons: number[];
  archetypes: { id: string; name: string }[];
  hasRoleData: boolean;
};
export type PitcherProfileVisualizationData = {
  arsenal: PitchArsenalRow[];
  usage: { pitchType: string; pitchName: string; pitchCount: number; usageRate: number }[];
  movement: { pitchType: string; pitchName: string; horizontal: number; vertical: number; usageRate: number }[];
};

type ProfileRow = {
  mlb_player_id: number; season: number; period_start: string; period_end: string;
  total_pitches: number | null; primary_pitch_type: string | null;
  primary_pitch_usage: number | null; secondary_pitch_type: string | null;
  fastball_velocity: number | null; overall_whiff_rate: number | null;
  overall_csw_rate: number | null; overall_xwoba_allowed: number | null;
  primary_archetype_id: string | null; archetype_probability: number | null;
  outlier_score: number | null; model_version: string | null; refreshed_at: string;
  map_x: number | null; map_y: number | null; starter_share: number | null;
  feature_version: string;
};
type PlayerRow = { mlb_player_id: number; full_name: string | null; throws: string | null; current_team_abbreviation: string | null };
type TeamRow = { abbreviation: string; name: string };
type ArchetypeRow = {
  archetype_id: string; archetype_name: string; archetype_slug: string;
  short_description: string | null; season: number; model_version: string;
  pitcher_count: number | null; representative_mlb_player_id: number | null;
  silhouette_score: number | null; feature_version: string;
};

async function hydrateProfiles(rows: ProfileRow[]): Promise<PitcherProfile[]> {
  if (!rows.length) return [];
  const supabase = await createClient();
  const playerIds = [...new Set(rows.map((row) => row.mlb_player_id))];
  const archetypeIds = [...new Set(rows.map((row) => row.primary_archetype_id).filter((id): id is string => Boolean(id)))];
  const [{ data: players }, { data: archetypes }, { data: teams }] = await Promise.all([
    supabase.from("dim_players").select("mlb_player_id,full_name,throws,current_team_abbreviation").in("mlb_player_id", playerIds),
    archetypeIds.length
      ? supabase.from("pitcher_archetypes").select("archetype_id,archetype_name,archetype_slug").in("archetype_id", archetypeIds)
      : Promise.resolve({ data: [], error: null }),
    supabase.from("dim_teams").select("abbreviation,name"),
  ]);
  const playerMap = new Map(((players ?? []) as PlayerRow[]).map((row) => [row.mlb_player_id, row]));
  const archetypeMap = new Map(((archetypes ?? []) as Pick<ArchetypeRow, "archetype_id" | "archetype_name" | "archetype_slug">[]).map((row) => [row.archetype_id, row]));
  const teamMap = new Map(((teams ?? []) as TeamRow[]).map((row) => [row.abbreviation, row.name]));
  if (process.env.PITCHER_METADATA_DIAGNOSTICS === "true") {
    const playerRows = (players ?? []) as PlayerRow[];
    console.info(`[pitchers] profiles=${rows.length} joined_players=${playerRows.length} joined_with_throws=${playerRows.filter((row) => row.throws !== null && row.throws.trim() !== "").length}`);
  }
  return rows.map((row) => {
    const player = playerMap.get(row.mlb_player_id);
    const archetype = row.primary_archetype_id ? archetypeMap.get(row.primary_archetype_id) : undefined;
    return {
      mlbPlayerId: row.mlb_player_id, fullName: player?.full_name ?? `MLB pitcher ${row.mlb_player_id}`,
      throws: player?.throws ?? null,
      teamAbbreviation: player?.current_team_abbreviation ?? null,
      teamName: player?.current_team_abbreviation ? teamMap.get(player.current_team_abbreviation) ?? null : null,
      season: row.season, periodStart: row.period_start,
      periodEnd: row.period_end, totalPitches: row.total_pitches ?? 0,
      primaryPitchType: row.primary_pitch_type, primaryPitchUsage: row.primary_pitch_usage,
      secondaryPitchType: row.secondary_pitch_type, fastballVelocity: row.fastball_velocity,
      overallWhiffRate: row.overall_whiff_rate, overallCswRate: row.overall_csw_rate,
      overallXwobaAllowed: row.overall_xwoba_allowed, archetypeId: row.primary_archetype_id,
      archetypeName: archetype?.archetype_name ?? null, archetypeSlug: archetype?.archetype_slug ?? null,
      archetypeProbability: row.archetype_probability, outlierScore: row.outlier_score,
      mapX: row.map_x, mapY: row.map_y, starterShare: row.starter_share,
      featureVersion: row.feature_version, modelVersion: row.model_version,
      refreshedAt: row.refreshed_at,
    };
  });
}

const PROFILE_COLUMNS =
  "mlb_player_id,season,period_start,period_end,total_pitches,starter_share,primary_pitch_type,primary_pitch_usage,secondary_pitch_type,fastball_velocity,overall_whiff_rate,overall_csw_rate,overall_xwoba_allowed,primary_archetype_id,archetype_probability,outlier_score,map_x,map_y,feature_version,model_version,refreshed_at";

/** Latest profile window for one pitcher. */
export async function getPitcherProfile(playerId: number): Promise<DataResult<PitcherProfile | null>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pitcher_profiles")
    .select(PROFILE_COLUMNS)
    .eq("mlb_player_id", playerId)
    .order("season", { ascending: false })
    .order("period_end", { ascending: false })
    .order("total_pitches", { ascending: false })
    .limit(1);
  if (error) return { data: null, error: error.message };
  const [profile] = await hydrateProfiles((data ?? []) as ProfileRow[]);
  return { data: profile ?? null, error: null };
}

/** Profiles assigned to one archetype, latest windows first. */
export async function listArchetypePitchers(archetypeId: string): Promise<DataResult<PitcherProfile[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pitcher_profiles")
    .select(PROFILE_COLUMNS)
    .eq("primary_archetype_id", archetypeId)
    .order("season", { ascending: false })
    .order("period_end", { ascending: false })
    .order("total_pitches", { ascending: false })
    .limit(1000);
  if (error) return { data: [], error: error.message };
  return { data: await hydrateProfiles((data ?? []) as ProfileRow[]), error: null };
}

export const PITCHER_PAGE_SIZE = 50;

export type PitcherPage = {
  rows: PitcherProfile[];
  /** Profiles matching the filters. */
  matching: number;
  /** All profiles, unfiltered. */
  total: number;
  page: number;
  pageCount: number;
};

/** Profile columns for each sort key; name/team sort on the joined player row. */
const SORT_COLUMNS: Record<Exclude<PitcherSortKey, "archetype">, string> = {
  name: "dim_players(full_name)",
  team: "dim_players(current_team_abbreviation)",
  velocity: "fastball_velocity",
  whiff: "overall_whiff_rate",
  xwoba: "overall_xwoba_allowed",
  pitches: "total_pitches",
  confidence: "archetype_probability",
  outlier: "outlier_score",
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * One page of the pitcher explorer, filtered, sorted and paged by the
 * database. Name, team and handedness filters go through the dim_players
 * foreign key. Sorting by archetype name has no join to order on, so that one
 * sort fetches the filtered rows and orders them here.
 */
export async function listPitcherPage(
  search: PitcherExplorerSearch,
  hasHandedness: boolean
): Promise<DataResult<PitcherPage>> {
  const supabase = await createClient();
  const sort = parseSort(search);
  const requestedPage = Math.max(Math.floor(Number(search.page)) || 1, 1);
  const minimum = Number(search.minPitches ?? DEFAULT_MIN_PITCHES) || 0;
  const season = Number(search.season);
  const query = search.q?.trim().replace(/[%_*\\]/g, "");
  const empty = (total: number): DataResult<PitcherPage> => ({
    data: { rows: [], matching: 0, total, page: 1, pageCount: 1 },
    error: null,
  });

  const totalResult = await supabase.from("pitcher_profiles").select("mlb_player_id", { count: "exact", head: true });
  if (totalResult.error) return { data: { rows: [], matching: 0, total: 0, page: 1, pageCount: 1 }, error: totalResult.error.message };
  const total = totalResult.count ?? 0;
  if (search.archetype && !UUID_PATTERN.test(search.archetype)) return empty(total);

  const filtered = () => {
    let builder = supabase
      .from("pitcher_profiles")
      .select(`${PROFILE_COLUMNS},dim_players!inner(full_name)`, { count: "exact" })
      .gte("total_pitches", minimum);
    if (query) builder = builder.ilike("dim_players.full_name", `%${query}%`);
    if (search.season && Number.isInteger(season)) builder = builder.eq("season", season);
    if (search.team) builder = builder.eq("dim_players.current_team_abbreviation", search.team);
    if (hasHandedness && search.throws) builder = builder.eq("dim_players.throws", search.throws);
    if (search.archetype) builder = builder.eq("primary_archetype_id", search.archetype);
    return builder;
  };

  if (sort.key === "archetype") {
    const { data, error, count } = await filtered().limit(1000);
    if (error) return { data: { rows: [], matching: 0, total, page: 1, pageCount: 1 }, error: error.message };
    const sorted = sortPitchers(await hydrateProfiles((data ?? []) as unknown as ProfileRow[]), sort.key, sort.direction);
    const matching = count ?? sorted.length;
    const pageCount = Math.max(Math.ceil(sorted.length / PITCHER_PAGE_SIZE), 1);
    const page = Math.min(requestedPage, pageCount);
    const start = (page - 1) * PITCHER_PAGE_SIZE;
    return { data: { rows: sorted.slice(start, start + PITCHER_PAGE_SIZE), matching, total, page, pageCount }, error: null };
  }

  const ascending = sort.direction === "asc";
  const sortColumn = SORT_COLUMNS[sort.key];
  const run = (page: number) => {
    const from = (page - 1) * PITCHER_PAGE_SIZE;
    return filtered()
      .order(sortColumn, { ascending, nullsFirst: false })
      .order("dim_players(full_name)", { ascending: true })
      .order("season", { ascending: false })
      .order("period_end", { ascending: false })
      .range(from, from + PITCHER_PAGE_SIZE - 1);
  };

  let page = requestedPage;
  let result = await run(page);
  const matching = result.count ?? 0;
  const pageCount = Math.max(Math.ceil(matching / PITCHER_PAGE_SIZE), 1);
  if (!result.error && page > pageCount) {
    // Asked past the end (e.g. a stale link after filtering): show the last page.
    page = pageCount;
    result = await run(page);
  }
  if (result.error) return { data: { rows: [], matching: 0, total, page: 1, pageCount: 1 }, error: result.error.message };

  return {
    data: {
      rows: await hydrateProfiles((result.data ?? []) as unknown as ProfileRow[]),
      matching,
      total,
      page,
      pageCount,
    },
    error: null,
  };
}

/** Explorer filter options, without loading every profile. */
export async function getPitcherExplorerOptions(): Promise<{
  teams: { abbreviation: string; name: string }[];
  hasHandedness: boolean;
}> {
  const supabase = await createClient();
  const [{ data: teams }, { data: withThrows }] = await Promise.all([
    supabase.from("dim_teams").select("abbreviation,name").order("name"),
    supabase
      .from("pitcher_profiles")
      .select("mlb_player_id,dim_players!inner(throws)")
      .not("dim_players.throws", "is", null)
      .neq("dim_players.throws", "")
      .limit(1),
  ]);
  return {
    teams: ((teams ?? []) as TeamRow[]).map((team) => ({ abbreviation: team.abbreviation, name: team.name })),
    hasHandedness: Boolean(withThrows?.length),
  };
}

export async function getPitcherArsenal(playerId: number): Promise<DataResult<PitchArsenalRow[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("pitcher_pitch_profiles").select("season,period_end,pitch_type,pitch_name,pitch_count,usage_rate,avg_velocity,avg_spin_rate,avg_ivb,avg_horizontal_break,whiff_rate,csw_rate,xwoba_allowed").eq("mlb_player_id", playerId).order("season", { ascending: false }).order("period_end", { ascending: false }).order("usage_rate", { ascending: false }).limit(100);
  if (error) return { data: [], error: error.message };
  type Row = { season: number; period_end: string; pitch_type: string; pitch_name: string | null; pitch_count: number; usage_rate: number | null; avg_velocity: number | null; avg_spin_rate: number | null; avg_ivb: number | null; avg_horizontal_break: number | null; whiff_rate: number | null; csw_rate: number | null; xwoba_allowed: number | null };
  const rows = (data ?? []) as Row[];
  const latest = rows[0];
  const current = latest ? rows.filter((row) => row.season === latest.season && row.period_end === latest.period_end) : [];
  return { data: current.map((row) => ({ pitchType: row.pitch_type, pitchName: row.pitch_name, pitchCount: row.pitch_count, usageRate: row.usage_rate, avgVelocity: row.avg_velocity, avgSpinRate: row.avg_spin_rate, avgIvb: row.avg_ivb, avgHorizontalBreak: row.avg_horizontal_break, whiffRate: row.whiff_rate, cswRate: row.csw_rate, xwobaAllowed: row.xwoba_allowed })), error: null };
}

export async function listPitcherArchetypes(): Promise<DataResult<PitcherArchetype[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("pitcher_archetypes").select("archetype_id,archetype_name,archetype_slug,short_description,season,model_version,feature_version,pitcher_count,representative_mlb_player_id,silhouette_score").order("season", { ascending: false }).order("cluster_number");
  if (error) return { data: [], error: error.message };
  const rows = (data ?? []) as ArchetypeRow[];
  const ids = rows.map((row) => row.archetype_id);
  const playerIds = rows.map((row) => row.representative_mlb_player_id).filter((id): id is number => id !== null);
  const [{ data: features }, { data: players }] = await Promise.all([
    ids.length ? supabase.from("pitcher_archetype_features").select("archetype_id,feature_name,feature_mean,feature_stddev,league_percentile,importance_rank").in("archetype_id", ids).lte("importance_rank", 5).order("importance_rank") : Promise.resolve({ data: [], error: null }),
    playerIds.length ? supabase.from("dim_players").select("mlb_player_id,full_name,throws,current_team_abbreviation").in("mlb_player_id", playerIds) : Promise.resolve({ data: [], error: null }),
  ]);
  type FeatureRow = { archetype_id: string; feature_name: string; feature_mean: number | null; feature_stddev: number | null; league_percentile: number | null; importance_rank: number | null };
  const featureRows = (features ?? []) as FeatureRow[];
  const playerMap = new Map(((players ?? []) as PlayerRow[]).map((row) => [row.mlb_player_id, row.full_name]));
  return { data: rows.map((row) => ({ archetypeId: row.archetype_id, name: row.archetype_name, slug: row.archetype_slug, shortDescription: row.short_description, season: row.season, modelVersion: row.model_version, featureVersion: row.feature_version, pitcherCount: row.pitcher_count ?? 0, representativeMlbPlayerId: row.representative_mlb_player_id, representativeName: row.representative_mlb_player_id ? playerMap.get(row.representative_mlb_player_id) ?? null : null, silhouetteScore: row.silhouette_score, features: featureRows.filter((feature) => feature.archetype_id === row.archetype_id).map((feature) => ({ name: feature.feature_name, mean: feature.feature_mean, stddev: feature.feature_stddev, leaguePercentile: feature.league_percentile, importanceRank: feature.importance_rank })) })), error: null };
}

/** PostgREST returns at most 1,000 rows per request; read larger sets in pages. */
const FETCH_PAGE_SIZE = 1000;
/** Safety cap so a runaway table can't stall a page render. */
const FETCH_MAX_ROWS = 20000;

type PageResult<T> = { data: T[] | null; error: { message: string } | null };

async function fetchAllRows<T>(
  page: (from: number, to: number) => PromiseLike<PageResult<T>>
): Promise<DataResult<T[]>> {
  const rows: T[] = [];
  for (let from = 0; from < FETCH_MAX_ROWS; from += FETCH_PAGE_SIZE) {
    const { data, error } = await page(from, from + FETCH_PAGE_SIZE - 1);
    if (error) return { data: rows, error: error.message };
    rows.push(...(data ?? []));
    if (!data || data.length < FETCH_PAGE_SIZE) break;
  }
  return { data: rows, error: null };
}

export type ArchetypePitchMix = ReturnType<typeof archetypePitchMix>;

/**
 * Arsenal fingerprints for several archetypes at once. Reads only the four
 * columns the fingerprint needs, for profiles in those archetypes, instead of
 * loading and hydrating whole pitcher profiles.
 */
export async function getArchetypePitchMixes(archetypeIds: string[]): Promise<DataResult<Map<string, ArchetypePitchMix>>> {
  const mixes = new Map<string, ArchetypePitchMix>();
  if (!archetypeIds.length) return { data: mixes, error: null };
  const supabase = await createClient();
  type Row = { mlb_player_id: number; season: number; primary_archetype_id: string; primary_pitch_type: string };
  const result = await fetchAllRows<Row>((from, to) =>
    supabase
      .from("pitcher_profiles")
      .select("mlb_player_id,season,primary_archetype_id,primary_pitch_type")
      .in("primary_archetype_id", archetypeIds)
      .not("primary_pitch_type", "is", null)
      .order("season", { ascending: false })
      .order("period_end", { ascending: false })
      .order("mlb_player_id", { ascending: true })
      .range(from, to)
  );
  const rows = result.data.map((row) => ({
    mlbPlayerId: row.mlb_player_id,
    season: row.season,
    archetypeId: row.primary_archetype_id,
    primaryPitchType: row.primary_pitch_type,
  }));
  for (const id of archetypeIds) mixes.set(id, archetypePitchMix(rows, id));
  return { data: mixes, error: result.error };
}

export type PitcherMapSearch = { q?: string; season?: string; archetype?: string; role?: string };

export type PitcherMapData = {
  points: PitcherMapPoint[];
  options: PitcherMapFilters;
  selectedSeason: number | null;
  /** Whether any season has stored map coordinates at all. */
  hasMapData: boolean;
};

/** Seasons that have map coordinates, newest first (one tiny query per season). */
async function mapSeasons(supabase: Awaited<ReturnType<typeof createClient>>) {
  const seasons: number[] = [];
  for (let i = 0; i < 25; i += 1) {
    let query = supabase.from("pitcher_profiles").select("season").not("map_x", "is", null).not("map_y", "is", null);
    if (seasons.length) query = query.lt("season", seasons[seasons.length - 1]);
    const { data, error } = await query.order("season", { ascending: false }).limit(1);
    if (error) return { seasons, error: error.message };
    const season = (data?.[0] as { season: number } | undefined)?.season;
    if (season === undefined) break;
    seasons.push(season);
  }
  return { seasons, error: null };
}

/**
 * Pitcher map for one season. The season and name search run in the database
 * and only the columns the chart needs are read; filter options come from
 * small lookups rather than from every profile. Archetype and role filters
 * apply to each pitcher's latest window, as before.
 */
export async function getPitcherMapData(search: PitcherMapSearch): Promise<DataResult<PitcherMapData>> {
  const supabase = await createClient();
  const seasonsResult = await mapSeasons(supabase);
  const seasons = seasonsResult.seasons;
  const requested = Number(search.season);
  const selectedSeason = seasons.includes(requested) ? requested : seasons[0] ?? null;
  const emptyOptions: PitcherMapFilters = { seasons, archetypes: [], hasRoleData: false };
  if (selectedSeason === null) {
    return {
      data: { points: [], options: emptyOptions, selectedSeason, hasMapData: false },
      error: seasonsResult.error,
    };
  }

  const query = search.q?.trim().replace(/[%_*\\]/g, "");
  type Row = {
    mlb_player_id: number; season: number; map_x: number; map_y: number;
    primary_archetype_id: string | null; primary_pitch_type: string | null;
    fastball_velocity: number | null; overall_whiff_rate: number | null;
    archetype_probability: number | null; starter_share: number | null;
    dim_players: { full_name: string | null } | { full_name: string | null }[] | null;
  };
  const [pointsResult, archetypesResult, roleResult] = await Promise.all([
    fetchAllRows<Row>((from, to) => {
      let builder = supabase
        .from("pitcher_profiles")
        .select(
          "mlb_player_id,season,map_x,map_y,primary_archetype_id,primary_pitch_type,fastball_velocity," +
            "overall_whiff_rate,archetype_probability,starter_share,dim_players!inner(full_name)"
        )
        .eq("season", selectedSeason)
        .not("map_x", "is", null)
        .not("map_y", "is", null);
      if (query) builder = builder.ilike("dim_players.full_name", `%${query}%`);
      return builder
        .order("mlb_player_id", { ascending: true })
        .order("period_end", { ascending: false })
        .order("total_pitches", { ascending: false })
        .range(from, to) as unknown as PromiseLike<PageResult<Row>>;
    }),
    supabase.from("pitcher_archetypes").select("archetype_id,archetype_name").eq("season", selectedSeason),
    supabase
      .from("pitcher_profiles")
      .select("mlb_player_id")
      .eq("season", selectedSeason)
      .not("map_x", "is", null)
      .not("starter_share", "is", null)
      .limit(1),
  ]);

  const archetypeNames = new Map(
    ((archetypesResult.data ?? []) as { archetype_id: string; archetype_name: string }[]).map((row) => [
      row.archetype_id,
      row.archetype_name,
    ])
  );

  // Rows are ordered by pitcher, newest window first: keep the first of each.
  const latest = new Map<number, Row>();
  for (const row of pointsResult.data) if (!latest.has(row.mlb_player_id)) latest.set(row.mlb_player_id, row);

  const points: PitcherMapPoint[] = [...latest.values()]
    .map((row) => {
      const player = Array.isArray(row.dim_players) ? row.dim_players[0] : row.dim_players;
      return {
        mlbPlayerId: row.mlb_player_id,
        fullName: player?.full_name ?? `MLB pitcher ${row.mlb_player_id}`,
        season: row.season,
        mapX: Number(row.map_x),
        mapY: Number(row.map_y),
        archetypeId: row.primary_archetype_id,
        archetypeName: row.primary_archetype_id ? archetypeNames.get(row.primary_archetype_id) ?? null : null,
        primaryPitchType: row.primary_pitch_type,
        fastballVelocity: row.fastball_velocity,
        overallWhiffRate: row.overall_whiff_rate,
        archetypeProbability: row.archetype_probability,
        starterShare: row.starter_share,
      };
    })
    .filter(
      (point) =>
        (!search.archetype || point.archetypeId === search.archetype) &&
        (!search.role ||
          point.starterShare === null ||
          (search.role === "starter" ? point.starterShare >= 0.5 : point.starterShare < 0.5))
    );

  return {
    data: {
      points,
      selectedSeason,
      hasMapData: true,
      options: {
        seasons,
        archetypes: [...archetypeNames]
          .map(([id, name]) => ({ id, name }))
          .sort((a, b) => a.name.localeCompare(b.name)),
        hasRoleData: Boolean(roleResult.data?.length),
      },
    },
    error: pointsResult.error ?? archetypesResult.error?.message ?? seasonsResult.error,
  };
}

export async function getPitcherProfileVisualizationData(playerId: number): Promise<DataResult<PitcherProfileVisualizationData>> {
  const arsenal = await getPitcherArsenal(playerId);
  return {
    data: {
      arsenal: arsenal.data,
      usage: arsenal.data
        .filter((pitch): pitch is PitchArsenalRow & { usageRate: number } => pitch.usageRate !== null)
        .map((pitch) => ({ pitchType: pitch.pitchType, pitchName: pitch.pitchName ?? pitch.pitchType, pitchCount: pitch.pitchCount, usageRate: pitch.usageRate })),
      movement: arsenal.data
        .filter((pitch): pitch is PitchArsenalRow & { avgHorizontalBreak: number; avgIvb: number; usageRate: number } => pitch.avgHorizontalBreak !== null && pitch.avgIvb !== null && pitch.usageRate !== null)
        .map((pitch) => ({ pitchType: pitch.pitchType, pitchName: pitch.pitchName ?? pitch.pitchType, horizontal: pitch.avgHorizontalBreak, vertical: pitch.avgIvb, usageRate: pitch.usageRate })),
    },
    error: arsenal.error,
  };
}

export async function getPitcherArchetype(slug: string): Promise<DataResult<PitcherArchetype | null>> {
  const result = await listPitcherArchetypes();
  return { data: result.data.find((row) => row.slug === slug) ?? null, error: result.error };
}

export async function getSimilarPitchers(playerId: number): Promise<DataResult<SimilarPitcher[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("pitcher_similarities").select("season,model_version,similar_mlb_player_id,similarity_score,feature_distance,same_archetype,similarity_explanation").eq("mlb_player_id", playerId).order("season", { ascending: false }).order("calculated_at", { ascending: false }).order("similarity_rank").limit(50);
  if (error) return { data: [], error: error.message };
  type Row = { season: number; model_version: string; similar_mlb_player_id: number; similarity_score: number; feature_distance: number | null; same_archetype: boolean | null; similarity_explanation: string | null };
  const allRows = (data ?? []) as Row[];
  const newest = allRows[0];
  const rows = newest ? allRows.filter((row) => row.season === newest.season && row.model_version === newest.model_version).slice(0, 10) : [];
  const similarIds = rows.map((row) => row.similar_mlb_player_id);
  const profileRows = similarIds.length
    ? await supabase
        .from("pitcher_profiles")
        .select(PROFILE_COLUMNS)
        .in("mlb_player_id", similarIds)
        .order("season", { ascending: false })
        .order("period_end", { ascending: false })
        .order("total_pitches", { ascending: false })
    : { data: [], error: null };
  const profiles = {
    data: await hydrateProfiles((profileRows.data ?? []) as ProfileRow[]),
    error: profileRows.error?.message ?? null,
  };
  const profileMap = new Map<number, PitcherProfile>();
  for (const profile of profiles.data) {
    if (!profileMap.has(profile.mlbPlayerId)) profileMap.set(profile.mlbPlayerId, profile);
  }
  return { data: rows.map((row) => ({ mlbPlayerId: row.similar_mlb_player_id, fullName: profileMap.get(row.similar_mlb_player_id)?.fullName ?? `MLB pitcher ${row.similar_mlb_player_id}`, similarityScore: row.similarity_score, featureDistance: row.feature_distance, sameArchetype: row.same_archetype, explanation: row.similarity_explanation, archetypeName: profileMap.get(row.similar_mlb_player_id)?.archetypeName ?? null })), error: profiles.error };
}

export async function getPitcherArchetypeRefreshStatus(): Promise<DataResult<{ finishedAt: string; recordsLoaded: number } | null>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("data_refresh_runs").select("finished_at,records_loaded").eq("pipeline_name", "build_pitcher_archetypes").eq("status", "success").order("finished_at", { ascending: false }).limit(1).maybeSingle();
  if (error) return { data: null, error: error.message };
  return { data: data ? { finishedAt: String(data.finished_at), recordsLoaded: Number(data.records_loaded ?? 0) } : null, error: null };
}
