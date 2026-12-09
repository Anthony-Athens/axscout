import Link from "next/link";

import InjuredBadge from "@/components/InjuredBadge";
import TeamChip from "@/components/ui/TeamChip";

export type ProbableStarter = {
  mlbGamePk: number;
  gameDate: string;
  opponentAbbreviation: string;
  isHome: boolean;
  mlbPlayerId: number | null;
  fullName: string | null;
  throws: string | null;
  era: number | null;
  whip: number | null;
  strikeouts: number | null;
  isInjured?: boolean;
};

function formatRate(value: number | null) {
  return value === null ? "Not announced" : value.toFixed(2);
}

function formatGameDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

export default function ProbableStarterCard({
  side,
  teamName,
  abbreviation,
  starters,
}: {
  side: "Team A" | "Team B";
  teamName: string;
  abbreviation: string;
  starters: ProbableStarter[];
}) {
  return (
    <article className="rounded-card border border-border bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">
            {side}
          </p>
          <h3 className="mt-1 text-base font-semibold text-fg">
            {teamName}
          </h3>
        </div>
        <TeamChip abbreviation={abbreviation} size="sm" className="shrink-0" />
      </div>

      {starters.length > 0 ? (
        <div className="mt-5 divide-y divide-border border-t border-border">
          {starters.map((pitcher) => (
            <div
              key={pitcher.mlbGamePk}
              className="py-4 first:pt-4 last:pb-0"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-fg-subtle">
                    {formatGameDate(pitcher.gameDate)} · {pitcher.isHome ? "vs" : "at"}{" "}
                    {pitcher.opponentAbbreviation}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {pitcher.fullName && pitcher.mlbPlayerId ? (
                      <Link
                        href={`/trends/individual?playerId=${pitcher.mlbPlayerId}`}
                        className="font-semibold text-fg hover:text-accent"
                      >
                        {pitcher.fullName}
                      </Link>
                    ) : (
                      <p className="font-semibold text-fg">
                        {pitcher.fullName ?? "Not announced"}
                      </p>
                    )}
                    {pitcher.isInjured && <InjuredBadge />}
                  </div>
                </div>
                {pitcher.throws && (
                  <span className="text-xs font-medium text-fg-subtle">
                    Throws {pitcher.throws}
                  </span>
                )}
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-3">
                <div>
                  <dt className="text-xs font-medium text-fg-subtle">ERA</dt>
                  <dd className="mt-1 text-sm font-semibold tabular-nums text-fg">
                    {formatRate(pitcher.era)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-fg-subtle">WHIP</dt>
                  <dd className="mt-1 text-sm font-semibold tabular-nums text-fg">
                    {formatRate(pitcher.whip)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-fg-subtle">K</dt>
                  <dd className="mt-1 text-sm font-semibold tabular-nums text-fg">
                    {pitcher.strikeouts ?? "--"}
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-5 text-sm text-fg-muted">No upcoming games found</p>
      )}
    </article>
  );
}
