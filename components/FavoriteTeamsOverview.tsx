import TeamChip from "@/components/ui/TeamChip";
import { cn } from "@/lib/cn";

type FavoriteTeamRow = {
  team_abbreviation: string;
  games_played: number;
  wins: number;
  losses: number;
  winning_percentage: number | null;
  runs_scored: number;
  runs_allowed: number;
  run_differential: number;
  rolling_14?: {
    games_played: number;
    wins: number;
    losses: number;
    winning_percentage: number | null;
    runs_scored_per_game: number | null;
    runs_allowed_per_game: number | null;
    run_differential_per_game: number | null;
  } | null;
};

function signedTone(value: number | null | undefined) {
  if (value === null || value === undefined || value === 0) return "text-fg";
  return value > 0 ? "text-positive" : "text-negative";
}

function signed(value: number | null | undefined) {
  if (value === null || value === undefined) return "--";
  return value > 0 ? `+${value}` : `${value}`;
}

export default function FavoriteTeamsOverview({
  teams,
}: {
  teams: FavoriteTeamRow[];
}) {
  if (!teams.length) {
    return (
      <p className="text-sm text-fg-muted">
        Select favorite teams below to personalize your dashboard.
      </p>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {teams.map((team) => {
        const metrics: Array<[string, string | number, string?]> = [
          ["Season Win %", team.winning_percentage ?? "--"],
          ["Season Diff", signed(team.run_differential), signedTone(team.run_differential)],
          [
            "Last 14",
            team.rolling_14 ? `${team.rolling_14.wins}-${team.rolling_14.losses}` : "--",
          ],
          [
            "Last 14 Diff/G",
            signed(team.rolling_14?.run_differential_per_game),
            signedTone(team.rolling_14?.run_differential_per_game),
          ],
          ["RS/G", team.rolling_14?.runs_scored_per_game ?? "--"],
          ["RA/G", team.rolling_14?.runs_allowed_per_game ?? "--"],
        ];

        return (
          <div
            key={team.team_abbreviation}
            className="rounded-card border border-border bg-surface-raised/50 p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="min-w-0">
                <TeamChip abbreviation={team.team_abbreviation} size="lg" bare showName />
              </h3>
              <span className="shrink-0 text-sm font-semibold tabular-nums text-fg-muted">
                {team.wins}-{team.losses}
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              {metrics.map(([label, value, tone]) => (
                <div key={label}>
                  <dt className="text-xs uppercase tracking-wide text-fg-subtle">{label}</dt>
                  <dd className={cn("mt-0.5 font-semibold tabular-nums", tone ?? "text-fg")}>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        );
      })}
    </div>
  );
}
