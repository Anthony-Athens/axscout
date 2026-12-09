import TeamChip from "@/components/ui/TeamChip";

export type RecentTeamGame = {
  mlb_game_pk: number;
  game_date: string;
  opponent_abbreviation: string;
  is_home: boolean;
  wins: number;
  losses: number;
  runs_scored: number | null;
  runs_allowed: number | null;
  run_differential: number | null;
};

function formatGameDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function formatDifferential(value: number | null) {
  if (value === null) {
    return "--";
  }

  return value > 0 ? `+${value}` : value;
}

export default function RecentTeamGamesTable({
  games,
}: {
  games: RecentTeamGame[];
}) {
  if (!games.length) {
    return <p className="text-sm text-fg-muted">No completed games found.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border-strong text-xs uppercase tracking-wide text-fg-subtle">
          <tr>
            <th className="py-3 pr-4">Date</th>
            <th className="py-3 pr-4">Opponent</th>
            <th className="py-3 pr-4">Home/Away</th>
            <th className="py-3 pr-4">Result</th>
            <th className="py-3 pr-4">RS</th>
            <th className="py-3 pr-4">RA</th>
            <th className="py-3">Diff</th>
          </tr>
        </thead>
        <tbody>
          {games.map((game) => (
            <tr key={game.mlb_game_pk} className="border-b border-border transition-colors hover:bg-surface-raised/60">
              <td className="py-3 pr-4 tabular-nums text-fg-muted">
                {formatGameDate(game.game_date)}
              </td>
              <td className="py-3 pr-4">
                <TeamChip abbreviation={game.opponent_abbreviation} bare />
              </td>
              <td className="py-3 pr-4 tabular-nums text-fg-muted">
                {game.is_home ? "Home" : "Away"}
              </td>
              <td className={`py-3 pr-4 font-semibold ${game.wins > game.losses ? "text-positive" : "text-negative"}`}>
                {game.wins > game.losses ? "W" : "L"}
              </td>
              <td className="py-3 pr-4 tabular-nums text-fg-muted">
                {game.runs_scored ?? "--"}
              </td>
              <td className="py-3 pr-4 tabular-nums text-fg-muted">
                {game.runs_allowed ?? "--"}
              </td>
              <td
                className={`py-3 font-semibold tabular-nums ${
                  (game.run_differential ?? 0) > 0
                    ? "text-positive"
                    : (game.run_differential ?? 0) < 0
                      ? "text-negative"
                      : "text-fg-muted"
                }`}
              >
                {formatDifferential(game.run_differential)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
