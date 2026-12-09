/**
 * Chart colors as literal hex values for libraries (Recharts) that write SVG
 * attributes directly. Keep in sync with the tokens in app/globals.css.
 */
export const chartTheme = {
  surface: "#121925",
  surfaceRaised: "#1a2332",
  grid: "#243044",
  axis: "#7a8699",
  text: "#e7ecf3",
  textMuted: "#a3aebf",
  accent: "#5b9dff",
  highlight: "#ffb547",
  positive: "#34d399",
  negative: "#f87171",
} as const;

/** Categorical series palette, ordered for separation on the dark surface. */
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
