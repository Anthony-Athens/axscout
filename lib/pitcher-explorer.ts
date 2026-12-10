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
  /** 1-based page number. */
  page?: string;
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

/**
 * Builds a /pitchers URL that keeps the current filters. Any change other than
 * the page itself (e.g. a new sort) goes back to page 1.
 */
export function explorerHref(search: PitcherExplorerSearch, overrides: Partial<PitcherExplorerSearch>) {
  const params = new URLSearchParams();
  const next = { ...search, page: undefined, ...overrides };
  for (const [key, value] of Object.entries(next)) {
    if (value && !(key === "page" && value === "1")) params.set(key, value);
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
export function archetypePitchMix(
  rows: Pick<PitcherProfile, "mlbPlayerId" | "season" | "archetypeId" | "primaryPitchType">[],
  archetypeId: string
) {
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
