import Badge from "@/components/ui/Badge";
import DataTable, { type DataTableColumn } from "@/components/ui/DataTable";
import TeamChip from "@/components/ui/TeamChip";
import { MISSING, moneyline, pct, signed } from "@/lib/format";
import {
  confidenceTone,
  formatFirstPitch,
  modelEdge,
  winProbabilities,
  type GameContext,
  type PredictionRow,
} from "@/lib/predictions";

type Item = { prediction: PredictionRow; context: GameContext };

const columns: DataTableColumn<Item>[] = [
  {
    key: "game",
    header: "Game",
    cell: ({ prediction }) => (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <TeamChip abbreviation={prediction.away_team} bare size="sm" />
        <span className="text-fg-subtle">@</span>
        <TeamChip abbreviation={prediction.home_team} bare size="sm" />
      </span>
    ),
  },
  {
    key: "time",
    header: "First pitch",
    className: "whitespace-nowrap text-xs",
    cell: ({ prediction, context }) => formatFirstPitch(context.firstPitch, prediction.game_date),
  },
  {
    key: "starters",
    header: "Starters",
    className: "text-xs",
    cell: ({ context }) => `${context.awayStarter ?? "TBD"} / ${context.homeStarter ?? "TBD"}`,
  },
  {
    key: "lean",
    header: "Lean",
    className: "font-semibold text-highlight",
    cell: ({ prediction }) => prediction.axscout_lean ?? MISSING,
  },
  {
    key: "win",
    header: "Win %",
    numeric: true,
    className: "font-semibold text-fg",
    cell: ({ prediction }) => {
      const probabilities = winProbabilities(prediction);
      return pct(
        prediction.predicted_winner === prediction.home_team ? probabilities.home : probabilities.away,
        0
      );
    },
  },
  {
    key: "confidence",
    header: "Conf.",
    cell: ({ prediction }) =>
      prediction.confidence ? (
        <Badge tone={confidenceTone(prediction.confidence)}>{prediction.confidence}</Badge>
      ) : (
        MISSING
      ),
  },
  {
    key: "market",
    header: "Market",
    className: "whitespace-nowrap text-xs tabular-nums",
    cell: ({ prediction }) =>
      `${prediction.away_team} ${moneyline(prediction.market_away_moneyline)} / ${prediction.home_team} ${moneyline(prediction.market_home_moneyline)}`,
  },
  {
    key: "edge",
    header: "Edge",
    numeric: true,
    cell: ({ prediction }) => {
      const edge = modelEdge(prediction);
      return signed(edge === null ? null : edge * 100, 1);
    },
  },
];

/** Compact, scrollable table view for power users. */
export default function PredictionTable({ items }: { items: Item[] }) {
  return (
    <DataTable
      columns={columns}
      rows={items}
      rowKey={({ prediction }) => prediction.mlb_game_pk}
      minWidth="980px"
      caption="Upcoming game predictions"
    />
  );
}
