/**
 * The single source of chart styling. Recharts writes SVG attributes directly,
 * so colors live here as literal hex values; keep them in sync with the tokens
 * in app/globals.css. No chart should hard-code a hex value anywhere else
 * (`npm run check:colors` enforces this for app/ and components/).
 */
export const chartTheme = {
  surface: "#121925",
  surfaceRaised: "#1a2332",
  grid: "#243044",
  axis: "#8290a3",
  text: "#e7ecf3",
  textMuted: "#a3aebf",
  accent: "#5b9dff",
  highlight: "#ffb547",
  positive: "#34d399",
  negative: "#f87171",
} as const;

/**
 * Categorical series palette, ordered for separation on the dark surface.
 * Adjacent entries differ in hue and lightness so the first 4–5 stay
 * distinguishable under the common color-vision deficiencies; past that,
 * pair color with labels or position.
 */
export const CHART_SERIES = [
  "#5b9dff",
  "#ffb547",
  "#34d399",
  "#f472b6",
  "#a78bfa",
  "#22d3ee",
  "#fb923c",
  "#94a3b8",
] as const;

/**
 * Color by meaning, not by chart: every offense chart uses one color and every
 * pitching chart another. Blue vs. orange keeps the pair separable for
 * red-green color blindness. The league average is always a dashed, muted line.
 */
export const SERIES_COLORS = {
  offense: CHART_SERIES[0],
  pitching: CHART_SERIES[6],
  reference: chartTheme.axis,
} as const;

export type SeriesKind = "offense" | "pitching";

/** Shared Recharts props so every chart has the same frame. */
export const axisProps = {
  stroke: chartTheme.grid,
  tickLine: false,
  tick: { fill: chartTheme.axis, fontSize: 12 },
} as const;

export const gridProps = {
  stroke: chartTheme.grid,
  strokeDasharray: "4 4",
} as const;

export const referenceLineProps = {
  stroke: SERIES_COLORS.reference,
  strokeDasharray: "5 5",
  strokeWidth: 1.5,
} as const;

export const tooltipCursor = { stroke: chartTheme.axis, strokeDasharray: "4 4" } as const;

/** Map from a dot size to an invisible hit area that is comfortable to tap. */
export const TOUCH_TARGET_RADIUS = 14;

/**
 * One color per Statcast pitch type, used everywhere a pitch appears (profile
 * charts, arsenal tables, archetype fingerprints, matchups). Families share a
 * hue range so the arsenal reads at a glance: fastballs warm (red → amber),
 * breaking balls cool (blue → violet), off-speed green/teal. Always render the
 * pitch code or name next to the color; never rely on color alone.
 */
export const PITCH_TYPE_COLORS: Record<string, string> = {
  // Fastballs
  FF: "#f87171",
  FA: "#fca5a5",
  SI: "#fb923c",
  FC: "#fbbf24",
  // Breaking balls
  SL: "#5b9dff",
  ST: "#22d3ee",
  SV: "#818cf8",
  CU: "#a78bfa",
  KC: "#c084fc",
  CS: "#d8b4fe",
  // Off-speed
  CH: "#34d399",
  FS: "#2dd4bf",
  FO: "#86efac",
  SC: "#a3e635",
  // Novelty
  KN: "#f472b6",
  EP: "#f9a8d4",
};

export const PITCH_TYPE_FALLBACK_COLOR = "#94a3b8";

export const PITCH_TYPE_NAMES: Record<string, string> = {
  FF: "Four-Seam",
  FA: "Fastball",
  SI: "Sinker",
  FC: "Cutter",
  SL: "Slider",
  ST: "Sweeper",
  SV: "Slurve",
  CU: "Curveball",
  KC: "Knuckle Curve",
  CS: "Slow Curve",
  CH: "Changeup",
  FS: "Splitter",
  FO: "Forkball",
  SC: "Screwball",
  KN: "Knuckleball",
  EP: "Eephus",
};

/** Display order for pitch families (fastballs first). */
export const PITCH_TYPE_ORDER = Object.keys(PITCH_TYPE_COLORS);

function normalizePitchType(code: string | null | undefined) {
  return (code ?? "").trim().toUpperCase();
}

export function pitchTypeColor(code: string | null | undefined) {
  return PITCH_TYPE_COLORS[normalizePitchType(code)] ?? PITCH_TYPE_FALLBACK_COLOR;
}

export function pitchTypeName(code: string | null | undefined, fallback?: string | null) {
  const normalized = normalizePitchType(code);
  return PITCH_TYPE_NAMES[normalized] ?? fallback ?? (normalized || "Unknown");
}
