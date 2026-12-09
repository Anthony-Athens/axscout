import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import TeamChip from "@/components/ui/TeamChip";
import WinProbabilityBar from "@/components/predictions/WinProbabilityBar";
import { cn } from "@/lib/cn";
import {
  confidenceTone,
  formatDecimal,
  formatFirstPitch,
  formatPercent,
  formatPrice,
  marketImplied,
  modelEdge,
  winProbabilities,
  type GameContext,
  type PredictionRow,
} from "@/lib/predictions";

function MatchupContext({ prediction }: { prediction: PredictionRow }) {
  const matchups = [
    {
      team: prediction.away_team,
      archetype: prediction.home_starter_archetype_name,
      ops: prediction.away_offense_matchup_ops,
      xwoba: prediction.away_offense_matchup_xwoba,
      quality: prediction.away_offense_matchup_sample_quality,
    },
    {
      team: prediction.home_team,
      archetype: prediction.away_starter_archetype_name,
      ops: prediction.home_offense_matchup_ops,
      xwoba: prediction.home_offense_matchup_xwoba,
      quality: prediction.home_offense_matchup_sample_quality,
    },
  ];

  if (matchups.every((matchup) => !matchup.archetype)) return null;

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-fg-subtle">
        Archetype matchup
      </p>
      <ul className="mt-1.5 space-y-1.5">
        {matchups.map((matchup) => (
          <li key={matchup.team}>
            <span className="font-medium text-fg">
              {matchup.team} vs {matchup.archetype ?? "unclassified starter"}
            </span>
            <span className="block text-xs tabular-nums text-fg-subtle">
              OPS {formatDecimal(matchup.ops)} · xwOBA {formatDecimal(matchup.xwoba)} ·{" "}
              {matchup.quality ?? "no"} sample
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-1.5 text-xs text-fg-subtle">Descriptive aggregate; low samples are neutral.</p>
    </div>
  );
}

function MarketRow({ prediction }: { prediction: PredictionRow }) {
  const market = marketImplied(prediction);
  const edge = modelEdge(prediction);
  const awayPrice = formatPrice(prediction.market_away_moneyline);
  const homePrice = formatPrice(prediction.market_home_moneyline);

  if (awayPrice === "--" && homePrice === "--") {
    return <p className="text-xs text-fg-subtle">No market line yet</p>;
  }

  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs tabular-nums">
      <span className="text-fg-muted">
        <span className="font-semibold text-fg-subtle">Market</span>{" "}
        {prediction.away_team} {awayPrice}
        {market && <span className="text-fg-subtle"> ({formatPercent(market.away)})</span>} ·{" "}
        {prediction.home_team} {homePrice}
        {market && <span className="text-fg-subtle"> ({formatPercent(market.home)})</span>}
      </span>
      {edge !== null && (
        <span
          className={cn(
            "font-semibold",
            edge > 0.005 ? "text-positive" : edge < -0.005 ? "text-negative" : "text-fg-muted"
          )}
          title="Model probability minus no-vig market probability for the lean"
        >
          Edge {edge > 0 ? "+" : ""}
          {(edge * 100).toFixed(1)} pts
        </span>
      )}
    </div>
  );
}

export default function PredictionCard({
  prediction,
  context,
}: {
  prediction: PredictionRow;
  context: GameContext;
}) {
  const probabilities = winProbabilities(prediction);
  const hasWhy =
    prediction.explanation ||
    prediction.edge_summary ||
    prediction.home_starter_archetype_name ||
    prediction.away_starter_archetype_name;

  return (
    <Card as="article" padding="none" className="flex flex-col">
      <header className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-1.5 text-sm">
            <TeamChip abbreviation={prediction.away_team} />
            <span className="text-fg-subtle" aria-label="at">@</span>
            <TeamChip abbreviation={prediction.home_team} />
          </h3>
          <p className="mt-1.5 text-xs text-fg-subtle">
            {formatFirstPitch(context.firstPitch, prediction.game_date)}
          </p>
        </div>
        {prediction.confidence && (
          <Badge tone={confidenceTone(prediction.confidence)} className="shrink-0">
            {prediction.confidence}
            <span className="sr-only"> confidence</span>
          </Badge>
        )}
      </header>

      <div className="flex flex-1 flex-col gap-4 px-4 py-4">
        <dl className="grid grid-cols-2 gap-3 text-xs">
          <div className="min-w-0">
            <dt className="text-fg-subtle">{prediction.away_team} starter</dt>
            <dd className="mt-0.5 truncate font-medium text-fg">{context.awayStarter ?? "Not announced"}</dd>
          </div>
          <div className="min-w-0 text-right">
            <dt className="text-fg-subtle">{prediction.home_team} starter</dt>
            <dd className="mt-0.5 truncate font-medium text-fg">{context.homeStarter ?? "Not announced"}</dd>
          </div>
        </dl>

        <div className="rounded-lg border border-highlight/30 bg-highlight/10 px-3 py-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-highlight">AXScout Lean</p>
          <p className="mt-0.5 font-semibold text-fg">{prediction.axscout_lean ?? "No lean"}</p>
        </div>

        <WinProbabilityBar
          awayTeam={prediction.away_team}
          homeTeam={prediction.home_team}
          away={probabilities.away}
          home={probabilities.home}
          favored={prediction.predicted_winner}
        />

        <MarketRow prediction={prediction} />

        {hasWhy && (
          <details className="group mt-auto rounded-lg border border-border bg-surface-raised/50 text-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 font-medium text-fg-muted transition-colors hover:text-fg [&::-webkit-details-marker]:hidden">
              Why this lean
              <span aria-hidden="true" className="text-fg-subtle transition-transform group-open:rotate-180">
                ▾
              </span>
            </summary>
            <div className="space-y-3 border-t border-border px-3 py-3 text-fg-muted">
              {prediction.explanation && <p className="leading-6">{prediction.explanation}</p>}
              {prediction.edge_summary && (
                <p className="text-xs leading-5">
                  <span className="font-semibold text-fg-subtle">Edge summary:</span> {prediction.edge_summary}
                </p>
              )}
              <MatchupContext prediction={prediction} />
            </div>
          </details>
        )}
      </div>

      <footer className="flex items-center justify-between border-t border-border px-4 py-2 text-xs text-fg-subtle">
        <span className="capitalize">{prediction.prediction_status}</span>
        <span>
          {prediction.market_sportsbook ? `${prediction.market_sportsbook} · ` : ""}v{prediction.model_version}
        </span>
      </footer>
    </Card>
  );
}
