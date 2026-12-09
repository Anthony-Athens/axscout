import Link from "next/link";

type GameRow = {
  mlb_game_pk: number;
  game_date: string;
  home_team:
    | { abbreviation: string }
    | { abbreviation: string }[]
    | null;
  away_team:
    | { abbreviation: string }
    | { abbreviation: string }[]
    | null;
  home_score: number | null;
  away_score: number | null;
  status: string | null;
  home_probable_pitcher_mlb_id: number | null;
  home_probable_pitcher_name: string | null;
  away_probable_pitcher_mlb_id: number | null;
  away_probable_pitcher_name: string | null;
};

function ProbablePitcher({
  playerId,
  name,
}: {
  playerId: number | null;
  name: string | null;
}) {
  if (!name) {
    return <>Not announced</>;
  }
  return playerId ? (
    <Link
      href={`/trends/individual?playerId=${playerId}`}
      className="font-medium text-fg hover:text-accent"
    >
      {name}
    </Link>
  ) : (
    <>{name}</>
  );
}

export default function TodaysGamesTable({ games }: { games: GameRow[] }) {
  if (!games.length) {
    return <p className="text-sm text-fg-muted">No games found for today.</p>;
  }

  const getAbbreviation = (
    team: { abbreviation: string } | { abbreviation: string }[] | null
  ) => {
    if (Array.isArray(team)) {
      return team[0]?.abbreviation ?? "TBD";
    }

    return team?.abbreviation ?? "TBD";
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border text-fg-muted">
          <tr>
            <th className="py-3">Matchup</th>
            <th className="py-3">Probable Starters</th>
            <th className="py-3">Status</th>
            <th className="py-3">Score</th>
          </tr>
        </thead>

        <tbody>
          {games.map((game) => (
            <tr key={game.mlb_game_pk} className="border-b border-border">
              <td className="py-3 pr-6 font-semibold text-fg">
                {getAbbreviation(game.away_team)} @ {getAbbreviation(game.home_team)}
              </td>

              <td className="py-3 pr-6 text-fg-muted">
                <div className="space-y-1 text-xs sm:text-sm">
                  <p>
                    <span className="font-medium text-fg-subtle">Away:</span>{" "}
                    <ProbablePitcher
                      playerId={game.away_probable_pitcher_mlb_id}
                      name={game.away_probable_pitcher_name}
                    />
                  </p>
                  <p>
                    <span className="font-medium text-fg-subtle">Home:</span>{" "}
                    <ProbablePitcher
                      playerId={game.home_probable_pitcher_mlb_id}
                      name={game.home_probable_pitcher_name}
                    />
                  </p>
                </div>
              </td>

              <td className="py-3 pr-6 text-fg">{game.status ?? "--"}</td>

              <td className="py-3 text-fg">
                {game.away_score ?? "-"} - {game.home_score ?? "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
