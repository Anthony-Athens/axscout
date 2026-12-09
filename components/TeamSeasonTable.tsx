import { cn } from "@/lib/cn";

type TeamSeasonRow = {
  team_abbreviation: string;
  games_played: number;
  wins: number;
  losses: number;
  winning_percentage: number | null;
  runs_scored: number;
  runs_allowed: number;
  run_differential: number;
};

const headings = ["GP", "W", "L", "Win %", "RS", "RA", "Diff"];

export default function TeamSeasonTable({
  rows,
}: {
  rows: TeamSeasonRow[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border-strong text-xs uppercase tracking-wide text-fg-subtle">
          <tr>
            <th scope="col" className="py-3 pr-4 font-semibold">Team</th>
            {headings.map((heading) => (
              <th key={heading} scope="col" className="py-3 pl-4 text-right font-semibold">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border tabular-nums">
          {rows.map((row) => (
            <tr key={row.team_abbreviation} className="transition-colors hover:bg-surface-raised/60">
              <td className="py-3 pr-4 font-semibold text-fg">{row.team_abbreviation}</td>
              <td className="py-3 pl-4 text-right text-fg-muted">{row.games_played}</td>
              <td className="py-3 pl-4 text-right text-fg-muted">{row.wins}</td>
              <td className="py-3 pl-4 text-right text-fg-muted">{row.losses}</td>
              <td className="py-3 pl-4 text-right font-medium text-fg">
                {row.winning_percentage ?? "--"}
              </td>
              <td className="py-3 pl-4 text-right text-fg-muted">{row.runs_scored}</td>
              <td className="py-3 pl-4 text-right text-fg-muted">{row.runs_allowed}</td>
              <td
                className={cn(
                  "py-3 pl-4 text-right font-semibold",
                  row.run_differential > 0
                    ? "text-positive"
                    : row.run_differential < 0
                      ? "text-negative"
                      : "text-fg-muted"
                )}
              >
                {row.run_differential > 0 ? `+${row.run_differential}` : row.run_differential}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
