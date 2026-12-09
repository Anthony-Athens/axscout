import PageHeader from "@/components/layout/PageHeader";
import PredictionCard from "@/components/predictions/PredictionCard";
import PredictionPerformance from "@/components/predictions/PredictionPerformance";
import PredictionTable from "@/components/predictions/PredictionTable";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import SectionCard from "@/components/ui/SectionCard";
import SegmentedLinks from "@/components/ui/SegmentedLinks";
import { getUpcomingPredictionItems } from "@/lib/data/predictions";
import { createPageMetadata } from "@/lib/metadata";
import type { PredictionResultRow } from "@/lib/predictions";
import { createClient } from "@/lib/supabase/server";

export const metadata = createPageMetadata({
  title: "Predictions",
  description:
    "View experimental MLB game predictions, market lines, expected starters, injury context, confidence levels, and model performance tracking.",
  path: "/predictions",
});

type Supabase = Awaited<ReturnType<typeof createClient>>;

const roadmap = [
  {
    title: "Game Win Probability",
    description:
      "Conservative probabilities from transparent team, starter, and availability rules.",
    status: "Rules v1 live",
  },
  {
    title: "Projected Score",
    description:
      "Expected run production for both clubs with transparent uncertainty ranges.",
    status: "Planned",
  },
  {
    title: "Expected Starters Impact",
    description:
      "Probable starter ERA and WHIP contribute when both starters are available.",
    status: "Rules v1 live",
  },
  {
    title: "Injury-Adjusted Context",
    description:
      "Active injury counts provide a small, capped availability adjustment.",
    status: "Rules v1 live",
  },
  {
    title: "Market Line Comparison",
    description:
      "AXScout probabilities are compared with the latest available moneyline.",
    status: "Rules v1 live",
  },
  {
    title: "Prediction History",
    description:
      "Completed forecasts are scored by model version with confidence-level accuracy.",
    status: "Tracking live",
  },
  {
    title: "Pitcher Archetype Matchups",
    description:
      "Team results against starter archetypes provide a small, sample-aware adjustment when available.",
    status: "Rules v1 live",
  },
];

const dataFoundation = [
  "Team season metrics",
  "Rolling 7-day team metrics",
  "Rolling 14-day team form",
  "Probable starting pitchers",
  "Pitcher ERA and WHIP",
  "Active injury reports",
  "Append-only market odds snapshots",
  "Team offense by pitcher archetype",
];

async function getPredictionResults(supabase: Supabase) {
  const rows: PredictionResultRow[] = [];
  const pageSize = 1000;
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("prediction_results")
      .select(
        "mlb_game_pk, game_date, home_team, away_team, actual_winner, predicted_winner, prediction_correct, confidence, model_name, model_version, scored_at"
      )
      .order("scored_at", { ascending: false })
      .order("mlb_game_pk", { ascending: false })
      .range(offset, offset + pageSize - 1);

    if (error || !data) {
      return rows;
    }
    rows.push(...(data as PredictionResultRow[]));
    if (data.length < pageSize) {
      return rows;
    }
    offset += pageSize;
  }
}

export default async function PredictionsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const query = await searchParams;
  const view = (Array.isArray(query.view) ? query.view[0] : query.view) === "table" ? "table" : "cards";

  const supabase = await createClient();
  const [items, predictionResults] = await Promise.all([
    getUpcomingPredictionItems(supabase),
    getPredictionResults(supabase),
  ]);
  const predictions = items.map((item) => item.prediction);

  return (
    <div className="space-y-8">
      <div>
        <Badge tone="accent" className="uppercase tracking-wide">
          Beta
        </Badge>
        <div className="mt-4">
          <PageHeader
            label="Prediction Intelligence"
            title="Predictions"
            description="Explainable MLB game forecasts using team form, expected starters, injury context, and market-aware comparisons."
          />
        </div>
        <aside
          role="note"
          className="-mt-2 flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs leading-5 text-fg-muted sm:items-center sm:text-sm"
        >
          <span aria-hidden="true" className="font-bold text-warning">!</span>
          <p>
            <span className="font-semibold text-warning">Experimental.</span>{" "}
            For informational and entertainment purposes only — not financial,
            gambling, or betting advice.
          </p>
        </aside>
      </div>

      <section aria-labelledby="predictions-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="predictions-heading"
              className="text-xl font-semibold text-fg"
            >
              Upcoming Games
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              Rules-based v1 forecasts with deliberately conservative
              probabilities and concise, deterministic reasoning.
            </p>
          </div>
          {predictions.length > 0 && (
            <SegmentedLinks
              label="Prediction view"
              segments={[
                { label: "Cards", href: "/predictions", active: view === "cards" },
                { label: "Table", href: "/predictions?view=table", active: view === "table" },
              ]}
            />
          )}
        </div>

        {!predictions.length ? (
          <EmptyState
            title="Predictions are being prepared."
            description="Check back soon as the rules-based prediction pipeline processes the next slate of MLB games."
          />
        ) : view === "table" ? (
          <PredictionTable items={items} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map(({ prediction, context }) => (
              <PredictionCard
                key={prediction.mlb_game_pk}
                prediction={prediction}
                context={context}
              />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="performance-heading">
        <div className="mb-5">
          <h2
            id="performance-heading"
            className="text-xl font-semibold text-fg"
          >
            Prediction Performance
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            Completed games scored against the forecast stored before first
            pitch. Tracking is still early, so accuracy becomes more meaningful
            as more games are scored.
          </p>
        </div>

        {predictionResults.length ? (
          <PredictionPerformance results={predictionResults} />
        ) : (
          <EmptyState
            title="Prediction tracking will populate after games with AXScout-generated predictions are completed."
            description="Completed historical games are intentionally not scored unless a prediction existed before first pitch, to avoid look-ahead bias."
          />
        )}
      </section>

      <SectionCard
        title="Prediction Roadmap"
        description="What is active in rules-based v1 and what remains on the model roadmap."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {roadmap.map((item) => (
            <article
              key={item.title}
              className="border-l-2 border-accent/40 py-2 pl-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm font-semibold text-fg">
                  {item.title}
                </h3>
                <span className="shrink-0 text-xs font-semibold text-accent">
                  {item.status}
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-fg-muted">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Data Foundation"
        description="The warehouse-backed context used by the current prediction rules."
      >
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dataFoundation.map((source) => (
            <li
              key={source}
              className="border-b border-border py-3 text-sm font-medium text-fg-muted"
            >
              {source}
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
