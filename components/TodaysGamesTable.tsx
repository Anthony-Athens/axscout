import Link from "next/link";

import Badge from "@/components/ui/Badge";
import TeamChip from "@/components/ui/TeamChip";
import { cn } from "@/lib/cn";

type TeamRef = { abbreviation: string } | { abbreviation: string }[] | null;

type GameRow = {
  mlb_game_pk: number;
  game_date: string;
  home_team: TeamRef;
  away_team: TeamRef;
  home_score: number | null;
  away_score: number | null;
  status: string | null;
  home_probable_pitcher_mlb_id: number | null;
  home_probable_pitcher_name: string | null;
  away_probable_pitcher_mlb_id: number | null;
  away_probable_pitcher_name: string | null;
};

function getAbbreviation(team: TeamRef) {
  if (Array.isArray(team)) return team[0]?.abbreviation ?? "TBD";
  return team?.abbreviation ?? "TBD";
}

function statusTone(status: string | null) {
  const value = status?.toLowerCase() ?? "";
  if (value.includes("progress") || value.includes("live")) return "positive" as const;
  if (value.includes("final") || value.includes("over")) return "neutral" as const;
  if (value.includes("postpone") || value.includes("delay") || value.includes("suspend")) return "warning" as const;
  return "accent" as const;
}

function ProbablePitcher({ playerId, name }: { playerId: number | null; name: string | null }) {
  if (!name) return <span className="text-fg-subtle">TBD</span>;
  return playerId ? (
    <Link
      href={`/trends/individual?playerId=${playerId}`}
      className="text-fg-muted transition-colors hover:text-accent"
    >
      {name}
    </Link>
  ) : (
    <span className="text-fg-muted">{name}</span>
  );
}

function TeamLine({
  abbreviation,
  score,
  leading,
  pitcherId,
  pitcherName,
}: {
  abbreviation: string;
  score: number | null;
  leading: boolean;
  pitcherId: number | null;
  pitcherName: string | null;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <TeamChip abbreviation={abbreviation} bare />
        <p className="mt-0.5 truncate pl-[1.125rem] text-xs">
          <ProbablePitcher playerId={pitcherId} name={pitcherName} />
        </p>
      </div>
      <span
        className={cn(
          "text-xl font-bold tabular-nums",
          score === null ? "text-fg-subtle" : leading ? "text-fg" : "text-fg-muted"
        )}
      >
        {score ?? "–"}
      </span>
    </div>
  );
}

/**
 * Today's slate as game chips: a horizontal, snap-scrolling row on phones and a
 * grid from `md` up.
 */
export default function TodaysGamesTable({ games }: { games: GameRow[] }) {
  if (!games.length) {
    return <p className="text-sm text-fg-muted">No games scheduled today.</p>;
  }

  return (
    <ul
      className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:snap-none md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3 xl:grid-cols-4"
      aria-label="Today's games"
    >
      {games.map((game) => {
        const away = getAbbreviation(game.away_team);
        const home = getAbbreviation(game.home_team);
        const awayScore = game.away_score;
        const homeScore = game.home_score;
        const hasScore = awayScore !== null && homeScore !== null;

        return (
          <li
            key={game.mlb_game_pk}
            className="w-64 shrink-0 snap-start rounded-lg border border-border bg-surface-raised/50 p-3 md:w-auto"
          >
            <div className="mb-2 flex items-center justify-between">
              <Badge tone={statusTone(game.status)}>{game.status ?? "Scheduled"}</Badge>
            </div>
            <div className="space-y-2">
              <TeamLine
                abbreviation={away}
                score={awayScore}
                leading={hasScore && awayScore > homeScore}
                pitcherId={game.away_probable_pitcher_mlb_id}
                pitcherName={game.away_probable_pitcher_name}
              />
              <TeamLine
                abbreviation={home}
                score={homeScore}
                leading={hasScore && homeScore > awayScore}
                pitcherId={game.home_probable_pitcher_mlb_id}
                pitcherName={game.home_probable_pitcher_name}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
