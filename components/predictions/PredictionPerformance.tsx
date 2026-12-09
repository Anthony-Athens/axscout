import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Stat from "@/components/ui/Stat";
import TeamChip from "@/components/ui/TeamChip";
import {
  accuracy,
  accuracyByVersion,
  formatGameDate,
  gradedRows,
  type PredictionResultRow,
} from "@/lib/predictions";
import { pct } from "@/lib/format";

const formatPercent = (value: number | null) => pct(value, 0);

const SMALL_SAMPLE = 30;

const modelLabels: Record<string, string> = { rules_based_v1: "Rules v1" };

function AccuracyBar({ value, label }: { value: number | null; label: string }) {
  return (
    <div
      className="h-1.5 overflow-hidden rounded-full bg-surface-raised"
      role="img"
      aria-label={`${label} ${formatPercent(value)}`}
    >
      <div className="h-full rounded-full bg-accent" style={{ width: `${(value ?? 0) * 100}%` }} />
    </div>
  );
}

function ConfidenceTile({
  confidence,
  rows,
}: {
  confidence: string;
  rows: PredictionResultRow[];
}) {
  const graded = gradedRows(rows);
  const value = accuracy(rows);
  const correct = graded.filter((row) => row.prediction_correct).length;

  return (
    <Card padding="sm">
      <Stat
        label={`${confidence} confidence`}
        value={formatPercent(value)}
        helperText={
          graded.length ? `${correct} of ${graded.length} correct` : "No graded games yet"
        }
      />
      <div className="mt-3">
        <AccuracyBar value={value} label={`${confidence} confidence accuracy`} />
      </div>
      {graded.length > 0 && graded.length < SMALL_SAMPLE && (
        <p className="mt-2 text-xs text-warning">Small sample — read with caution</p>
      )}
    </Card>
  );
}

function ResultBadge({ correct }: { correct: boolean | null }) {
  if (correct === null) {
    return (
      <Badge tone="neutral" className="w-7 justify-center px-0">
        <span aria-hidden="true">–</span>
        <span className="sr-only">Pending</span>
      </Badge>
    );
  }
  return (
    <Badge tone={correct ? "positive" : "negative"} className="w-7 justify-center px-0">
      <span aria-hidden="true">{correct ? "✓" : "✗"}</span>
      <span className="sr-only">{correct ? "Correct" : "Incorrect"}</span>
    </Badge>
  );
}

export default function PredictionPerformance({ results }: { results: PredictionResultRow[] }) {
  const graded = gradedRows(results);
  const pending = results.length - graded.length;
  const versions = accuracyByVersion(results);
  const groups = (["High", "Medium", "Low"] as const).map((confidence) => ({
    confidence,
    rows: results.filter((result) => result.confidence === confidence),
  }));
  const recent = results.slice(0, 10);

  return (
    <div className="space-y-4">
      <Card padding="sm" className="grid grid-cols-2 gap-4 sm:p-5 lg:grid-cols-3">
        <Stat
          label="Predictions graded"
          value={graded.length.toLocaleString("en-US")}
          helperText={pending ? `${pending.toLocaleString("en-US")} pending or void` : "All tracked model versions"}
        />
        <Stat
          label="Overall accuracy"
          value={formatPercent(accuracy(results))}
          helperText={
            versions.length > 1 ? "All versions combined — see breakdown below" : "All graded games"
          }
        />
        <Stat
          label="Last scored game"
          value={formatGameDate(results[0]?.game_date)}
          helperText="Latest completed prediction"
          className="col-span-2 lg:col-span-1"
        />
      </Card>

      <Card padding="none">
        <h3 className="border-b border-border px-4 py-3 font-semibold text-fg sm:px-5">
          Accuracy by model version
        </h3>
        <ul className="divide-y divide-border">
          {versions.map((version) => (
            <li
              key={`${version.modelName}@${version.modelVersion}`}
              className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3 text-sm sm:grid-cols-[minmax(0,12rem)_1fr_auto] sm:px-5"
            >
              <span className="min-w-0 truncate font-medium text-fg">
                {modelLabels[version.modelName] ?? version.modelName}{" "}
                <span className="text-fg-muted">v{version.modelVersion}</span>
              </span>
              <span className="text-right font-semibold tabular-nums text-fg sm:order-last">
                {formatPercent(version.accuracy)}
                <span className="ml-2 text-xs font-normal text-fg-muted">
                  {version.correct}/{version.graded} graded
                </span>
              </span>
              <div className="col-span-2 sm:col-span-1">
                <AccuracyBar
                  value={version.accuracy}
                  label={`Version ${version.modelVersion} accuracy`}
                />
                {(version.graded < SMALL_SAMPLE || version.pending > 0) && (
                  <p className="mt-1 text-xs text-fg-subtle">
                    {version.graded < SMALL_SAMPLE && (
                      <span className="text-warning">Small sample</span>
                    )}
                    {version.graded < SMALL_SAMPLE && version.pending > 0 && " · "}
                    {version.pending > 0 && `${version.pending} pending`}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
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
              <ResultBadge correct={result.prediction_correct} />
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
                  {result.prediction_correct === null && " · Pending"}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
