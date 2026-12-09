import type { PitcherProfile } from "@/lib/data/pitchers";

/** URL search params understood by /pitchers. */
export type PitcherExplorerSearch = {
  q?: string;
  season?: string;
  team?: string;
  archetype?: string;
  throws?: string;
  minPitches?: string;
  sort?: string;
  dir?: string;
};

export type PitcherSortKey =
  | "name"
  | "team"
  | "archetype"
  | "velocity"
  | "whiff"
  | "xwoba"
  | "pitches"
  | "confidence"
  | "outlier";

export type SortDirection = "asc" | "desc";

const SORT_KEYS: PitcherSortKey[] = ["name", "team", "archetype", "velocity", "whiff", "xwoba", "pitches", "confidence", "outlier"];
const TEXT_SORTS = new Set<PitcherSortKey>(["name", "team", "archetype"]);

export const DEFAULT_MIN_PITCHES = "300";
export const MIN_PITCH_OPTIONS = ["100", "300", "500", "750", "1000"];

export function parseSort(search: PitcherExplorerSearch): { key: PitcherSortKey; direction: SortDirection } {
  const key = SORT_KEYS.includes(search.sort as PitcherSortKey) ? (search.sort as PitcherSortKey) : "name";
  const fallback: SortDirection = TEXT_SORTS.has(key) ? "asc" : "desc";
  const direction = search.dir === "asc" || search.dir === "desc" ? search.dir : fallback;
  return { key, direction };
}

function sortValue(pitcher: PitcherProfile, key: PitcherSortKey): string | number | null {
  switch (key) {
    case "name": return pitcher.fullName;
    case "team": return pitcher.teamAbbreviation;
    case "archetype": return pitcher.archetypeName;
    case "velocity": return pitcher.fastballVelocity;
    case "whiff": return pitcher.overallWhiffRate;
    case "xwoba": return pitcher.overallXwobaAllowed;
    case "pitches": return pitcher.totalPitches;
    case "confidence": return pitcher.archetypeProbability;
    case "outlier": return pitcher.outlierScore;
  }
}

/** Sorts with missing values always last, regardless of direction. */
export function sortPitchers(rows: PitcherProfile[], key: PitcherSortKey, direction: SortDirection) {
  const sign = direction === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = sortValue(a, key);
    const right = sortValue(b, key);
    if (left === null && right === null) return a.fullName.localeCompare(b.fullName);
    if (left === null) return 1;
    if (right === null) return -1;
    const result = typeof left === "string" || typeof right === "string"
      ? String(left).localeCompare(String(right))
      : left - right;
    return result * sign || a.fullName.localeCompare(b.fullName);
  });
}

export function filterPitchers(rows: PitcherProfile[], search: PitcherExplorerSearch, hasHandedness: boolean) {
  const minimum = Number(search.minPitches ?? DEFAULT_MIN_PITCHES) || 0;
  const query = search.q?.trim().toLowerCase();
  return rows.filter((row) =>
    (!query || row.fullName.toLowerCase().includes(query)) &&
    (!search.season || row.season === Number(search.season)) &&
    (!search.team || row.teamAbbreviation === search.team) &&
    (!search.archetype || row.archetypeId === search.archetype) &&
    (!hasHandedness || !search.throws || row.throws === search.throws) &&
    row.totalPitches >= minimum
  );
}

/** Builds a /pitchers URL that keeps the current filters. */
export function explorerHref(search: PitcherExplorerSearch, overrides: Partial<PitcherExplorerSearch>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...search, ...overrides })) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return `/pitchers${query ? `?${query}` : ""}#explore-pitchers`;
}

/** Number of filters that differ from the defaults (for the mobile "Filters" button). */
export function activeFilterCount(search: PitcherExplorerSearch) {
  return [
    search.season,
    search.team,
    search.archetype,
    search.throws,
    search.minPitches && search.minPitches !== DEFAULT_MIN_PITCHES ? search.minPitches : undefined,
  ].filter(Boolean).length;
}

/**
 * Arsenal fingerprint for an archetype: the share of its member pitchers whose
 * primary pitch is each type (one row per pitcher-season, latest window).
 * Derived from existing profile fields; no pitch-level query needed.
 */
export function archetypePitchMix(rows: PitcherProfile[], archetypeId: string) {
  const seen = new Set<string>();
  const counts = new Map<string, number>();
  for (const row of rows) {
    if (row.archetypeId !== archetypeId || !row.primaryPitchType) continue;
    const key = `${row.mlbPlayerId}-${row.season}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const code = row.primaryPitchType.toUpperCase();
    counts.set(code, (counts.get(code) ?? 0) + 1);
  }
  const total = [...counts.values()].reduce((sum, value) => sum + value, 0);
  return [...counts]
    .map(([code, count]) => ({ code, share: total ? count / total : 0 }))
    .sort((a, b) => b.share - a.share);
}

export const formatPct =(value: number | null) => value === null ? "—" : `${(value * 100).toFixed(1)}%`;
export const formatNum = (value: number | null, digits = 1) => value === null ? "—" : value.toFixed(digits);
export const formatRate = (value: number | null) => value === null ? "—" : value.toFixed(3).replace(/^0/, "");
