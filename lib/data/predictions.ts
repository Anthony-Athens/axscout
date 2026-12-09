import "server-only";

import {
  asNumber,
  modelEdge,
  winProbabilities,
  type GameContext,
  type PredictionRow,
} from "@/lib/predictions";
import { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export const CURRENT_MODEL = { name: "rules_based_v1", version: "0.2.0" } as const;

const PREDICTION_COLUMNS =
  "mlb_game_pk, game_date, home_team, away_team, predicted_winner, home_win_probability, away_win_probability, confidence, axscout_lean, market_sportsbook, market_home_moneyline, market_away_moneyline, edge_summary, explanation, home_starter_archetype_name, away_starter_archetype_name, home_offense_matchup_ops, home_offense_matchup_xwoba, home_offense_matchup_sample_quality, away_offense_matchup_ops, away_offense_matchup_xwoba, away_offense_matchup_sample_quality, model_version, prediction_status";

type FactGameRow = {
  mlb_game_pk: number;
  home_probable_pitcher_name: string | null;
  away_probable_pitcher_name: string | null;
};

type OddsTimeRow = {
  mlb_game_pk: number | null;
  commence_time: string;
  snapshot_at: string;
};

export type PredictionItem = { prediction: PredictionRow; context: GameContext };

/** Upcoming predictions (today onward) joined with starters and first-pitch time. */
export async function getUpcomingPredictionItems(supabase: Supabase, limit = 100): Promise<PredictionItem[]> {
  const today = new Date().toISOString().slice(0, 10);
  const { data: predictionData } = await supabase
    .from("game_predictions")
    .select(PREDICTION_COLUMNS)
    .gte("game_date", today)
    .eq("model_name", CURRENT_MODEL.name)
    .eq("model_version", CURRENT_MODEL.version)
    .order("game_date")
    .order("mlb_game_pk")
    .limit(limit);

  const predictions = (predictionData ?? []) as PredictionRow[];
  const gameIds = predictions.map((prediction) => prediction.mlb_game_pk);
  if (!gameIds.length) return [];

  const [{ data: factGameData }, { data: oddsTimeData }] = await Promise.all([
    supabase
      .from("fact_games")
      .select("mlb_game_pk, home_probable_pitcher_name, away_probable_pitcher_name")
      .in("mlb_game_pk", gameIds),
    supabase
      .from("odds_snapshots")
      .select("mlb_game_pk, commence_time, snapshot_at")
      .in("mlb_game_pk", gameIds)
      .eq("market_key", "h2h")
      .order("snapshot_at", { ascending: false })
      .limit(1000),
  ]);

  const gamesByPk = new Map(((factGameData ?? []) as FactGameRow[]).map((game) => [game.mlb_game_pk, game]));
  const timesByPk = new Map<number, string>();
  for (const row of (oddsTimeData ?? []) as OddsTimeRow[]) {
    if (row.mlb_game_pk !== null && !timesByPk.has(row.mlb_game_pk)) {
      timesByPk.set(row.mlb_game_pk, row.commence_time);
    }
  }

  return predictions.map((prediction) => {
    const game = gamesByPk.get(prediction.mlb_game_pk);
    return {
      prediction,
      context: {
        firstPitch: timesByPk.get(prediction.mlb_game_pk),
        awayStarter: game?.away_probable_pitcher_name ?? null,
        homeStarter: game?.home_probable_pitcher_name ?? null,
      },
    };
  });
}

const CONFIDENCE_RANK = { High: 3, Medium: 2, Low: 1 } as const;

/**
 * The strongest leans on the next slate: earliest game date only, ranked by
 * confidence, then model edge vs. the market, then distance from a coin flip.
 */
export function pickTopLeans(items: PredictionItem[], count = 3) {
  const nextDate = items[0]?.prediction.game_date;
  const slate = items.filter((item) => item.prediction.game_date === nextDate && item.prediction.predicted_winner);
  const strength = (item: PredictionItem) => {
    const probabilities = winProbabilities(item.prediction);
    const favored = Math.max(asNumber(probabilities.home) ?? 0.5, asNumber(probabilities.away) ?? 0.5);
    return favored - 0.5;
  };
  return [...slate]
    .sort((a, b) =>
      (CONFIDENCE_RANK[b.prediction.confidence ?? "Low"] ?? 0) - (CONFIDENCE_RANK[a.prediction.confidence ?? "Low"] ?? 0) ||
      (modelEdge(b.prediction) ?? -1) - (modelEdge(a.prediction) ?? -1) ||
      strength(b) - strength(a)
    )
    .slice(0, count);
}

/** Overall accuracy across all scored predictions, via two head-only counts. */
export async function getModelAccuracy(supabase: Supabase) {
  const [total, correct] = await Promise.all([
    supabase.from("prediction_results").select("*", { count: "exact", head: true }),
    supabase.from("prediction_results").select("*", { count: "exact", head: true }).eq("prediction_correct", true),
  ]);

  if (total.error || correct.error || !total.count) {
    return null;
  }

  return { scored: total.count, accuracy: (correct.count ?? 0) / total.count };
}
