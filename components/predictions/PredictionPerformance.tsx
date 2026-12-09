import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Stat from "@/components/ui/Stat";
import TeamChip from "@/components/ui/TeamChip";
import {
  accuracy,
  formatGameDate,
  formatPercent,
  type PredictionResultRow,
} from "@/lib/predictions";

function ConfidenceTile({
  confidence,
  rows,
}: {
  confidence: string;
  rows: PredictionResultRow[];
}) {
  const value = accuracy(rows);
  const correct = rows.filter((row) => row.prediction_correct).length;

  return (
    <Card padding="sm">
      <Stat
        label={`${confidence} confidence`}
        value={formatPercent(value)}
        helperText={
          rows.length ? `${correct} of ${rows.length} correct` : "No scored games yet"
        }
      />
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-raised"
        role="img"
        aria-label={`${confidence} confidence accuracy ${formatPercent(value)}`}
      >
        <div className="h-full rounded-full bg-accent" style={{ width: `${(value ?? 0) * 100}%` }} />
      </div>
      {rows.length > 0 && rows.length < 30 && (
        <p className="mt-2 text-xs text-warning">Small sample — read with caution</p>
      )}
    </Card>
  );
}

export default function PredictionPerformance({ results }: { results: PredictionResultRow[] }) {
  const rulesV1 = results.filter((result) => result.model_name === "rules_based_v1");
  const groups = (["High", "Medium", "Low"] as const).map((confidence) => ({
    confidence,
    rows: results.filter((result) => result.confidence === confidence),
  }));
  const recent = results.slice(0, 10);

  return (
    <div className="space-y-4">
      <Card padding="sm" className="grid grid-cols-2 gap-4 sm:p-5 lg:grid-cols-3">
        <Stat label="Predictions scored" value={results.length} helperText="All tracked model versions" />
        <Stat
          label="Overall accuracy"
          value={formatPercent(accuracy(results))}
          helperText={`Rules v1: ${formatPercent(accuracy(rulesV1))}`}
        />
        <Stat
          label="Last scored game"
          value={formatGameDate(results[0]?.game_date)}
          helperText="Latest completed prediction"
          className="col-span-2 lg:col-span-1"
        />
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {groups.map(({ confidence, rows }) => (
          <ConfidenceTile key={confidence} confidence={confidence} rows={rows} />
        ))}
      </div>

      <Card padding="none">
        <h3 className="border-b border-border px-4 py-3 font-semibold text-fg sm:px-5">
          Recent results
        </h3>
        <ul className="divide-y divide-border">
          {recent.map((result) => (
            <li
              key={`${result.mlb_game_pk}-${result.model_name}-${result.model_version}`}
              className="flex items-center gap-3 px-4 py-2.5 text-sm sm:px-5"
            >
              <Badge
                tone={result.prediction_correct ? "positive" : "negative"}
                className="w-7 justify-center px-0"
              >
                <span aria-hidden="true">{result.prediction_correct ? "✓" : "✗"}</span>
                <span className="sr-only">{result.prediction_correct ? "Correct" : "Incorrect"}</span>
              </Badge>
              <span className="w-12 shrink-0 text-xs tabular-nums text-fg-subtle">
                {formatGameDate(result.game_date)}
              </span>
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <TeamChip abbreviation={result.away_team} bare size="sm" />
                <span className="text-fg-subtle">@</span>
                <TeamChip abbreviation={result.home_team} bare size="sm" />
              </span>
              <span className="ml-auto min-w-0 truncate text-right text-xs text-fg-muted">
                Picked <span className="font-semibold text-fg">{result.predicted_winner ?? "--"}</span>
                <span className="hidden sm:inline">
                  {" "}· {result.confidence ?? "--"} · v{result.model_version}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
