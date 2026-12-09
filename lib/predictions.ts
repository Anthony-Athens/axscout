/** Shapes and display helpers shared by the predictions page components. */

export type NumericValue = number | string | null;
export type Confidence = "Low" | "Medium" | "High";
export type SampleQuality = "low" | "medium" | "high";

export type PredictionRow = {
  mlb_game_pk: number;
  game_date: string;
  home_team: string;
  away_team: string;
  predicted_winner: string | null;
  home_win_probability: NumericValue;
  away_win_probability: NumericValue;
  confidence: Confidence | null;
  axscout_lean: string | null;
  market_sportsbook: string | null;
  market_home_moneyline: NumericValue;
  market_away_moneyline: NumericValue;
  edge_summary: string | null;
  explanation: string | null;
  home_starter_archetype_name: string | null;
  away_starter_archetype_name: string | null;
  home_offense_matchup_ops: NumericValue;
  home_offense_matchup_xwoba: NumericValue;
  home_offense_matchup_sample_quality: SampleQuality | null;
  away_offense_matchup_ops: NumericValue;
  away_offense_matchup_xwoba: NumericValue;
  away_offense_matchup_sample_quality: SampleQuality | null;
  model_version: string;
  prediction_status: string;
};

/** Extra per-game context joined in on the page. */
export type GameContext = {
  firstPitch?: string;
  awayStarter: string | null;
  homeStarter: string | null;
};

export type PredictionResultRow = {
  mlb_game_pk: number;
  game_date: string;
  home_team: string;
  away_team: string;
  actual_winner: string | null;
  predicted_winner: string | null;
  prediction_correct: boolean | null;
  confidence: Confidence | null;
  model_name: string;
  model_version: string;
  scored_at: string;
};

export function asNumber(value: NumericValue | undefined) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatPrice(value: NumericValue) {
  const price = asNumber(value);
  if (price === null) return "--";
  return price > 0 ? `+${Math.round(price)}` : `${Math.round(price)}`;
}

export function formatPercent(value: number | null) {
  return value === null ? "--" : `${Math.round(value * 100)}%`;
}

export function formatDecimal(value: NumericValue, digits = 3) {
  const number = asNumber(value);
  return number === null ? "--" : number.toFixed(digits).replace(/^0/, "");
}

/** American moneyline -> raw implied probability (includes the vig). */
function impliedFromMoneyline(value: NumericValue) {
  const price = asNumber(value);
  if (price === null || price === 0) return null;
  return price < 0 ? -price / (-price + 100) : 100 / (price + 100);
}

/** No-vig market probabilities for each side, or null without both prices. */
export function marketImplied(prediction: PredictionRow) {
  const away = impliedFromMoneyline(prediction.market_away_moneyline);
  const home = impliedFromMoneyline(prediction.market_home_moneyline);
  if (away === null || home === null) return null;
  const total = away + home;
  return { away: away / total, home: home / total };
}

export function winProbabilities(prediction: PredictionRow) {
  let away = asNumber(prediction.away_win_probability);
  let home = asNumber(prediction.home_win_probability);
  if (away === null && home !== null) away = 1 - home;
  if (home === null && away !== null) home = 1 - away;
  return { away, home };
}

/** Model probability minus market probability for the predicted winner. */
export function modelEdge(prediction: PredictionRow) {
  const market = marketImplied(prediction);
  const model = winProbabilities(prediction);
  if (!market || !prediction.predicted_winner) return null;
  const side = prediction.predicted_winner === prediction.home_team ? "home" : "away";
  const modelProbability = model[side];
  return modelProbability === null ? null : modelProbability - market[side];
}

export function confidenceTone(confidence: Confidence | null) {
  if (confidence === "High") return "positive" as const;
  if (confidence === "Medium") return "accent" as const;
  return "neutral" as const;
}

export function formatFirstPitch(value: string | undefined, fallbackDate: string) {
  const date = new Date(value ?? `${fallbackDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) return fallbackDate;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(value ? { hour: "numeric" as const, minute: "2-digit" as const, timeZoneName: "short" as const } : {}),
    timeZone: "America/New_York",
  }).format(date);
}

export function formatGameDate(value: string | undefined) {
  if (!value) return "--";
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
}

/** Rows with a real result. A null prediction_correct (postponed, not yet scored) is pending. */
export function gradedRows(rows: PredictionResultRow[]) {
  return rows.filter((row) => row.prediction_correct !== null);
}

/** Share of graded predictions that were correct; pending rows are ignored. */
export function accuracy(rows: PredictionResultRow[]) {
  const graded = gradedRows(rows);
  if (!graded.length) return null;
  return graded.filter((row) => row.prediction_correct).length / graded.length;
}

export type VersionAccuracy = {
  modelName: string;
  modelVersion: string;
  graded: number;
  correct: number;
  pending: number;
  accuracy: number | null;
  lastScoredAt: string;
};

/** Accuracy per model name + version, most recently scored version first. */
export function accuracyByVersion(rows: PredictionResultRow[]): VersionAccuracy[] {
  const groups = new Map<string, VersionAccuracy>();
  for (const row of rows) {
    const key = `${row.model_name}@${row.model_version}`;
    const group = groups.get(key) ?? {
      modelName: row.model_name,
      modelVersion: row.model_version,
      graded: 0,
      correct: 0,
      pending: 0,
      accuracy: null,
      lastScoredAt: row.scored_at,
    };
    if (row.prediction_correct === null) group.pending += 1;
    else {
      group.graded += 1;
      if (row.prediction_correct) group.correct += 1;
    }
    if (row.scored_at > group.lastScoredAt) group.lastScoredAt = row.scored_at;
    groups.set(key, group);
  }
  return [...groups.values()]
    .map((group) => ({ ...group, accuracy: group.graded ? group.correct / group.graded : null }))
    .sort((a, b) => b.lastScoredAt.localeCompare(a.lastScoredAt));
}
