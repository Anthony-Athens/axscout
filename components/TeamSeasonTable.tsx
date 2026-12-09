"use client";

import Link from "next/link";
import { useState } from "react";

import TeamChip from "@/components/ui/TeamChip";
import { cn } from "@/lib/cn";
import { getTeamIdentity } from "@/lib/team-colors";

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

const FILTERS = [
  { id: "all", label: "MLB" },
  { id: "AL", label: "AL" },
  { id: "NL", label: "NL" },
  { id: "AL-East", label: "AL East" },
  { id: "AL-Central", label: "AL Central" },
  { id: "AL-West", label: "AL West" },
  { id: "NL-East", label: "NL East" },
  { id: "NL-Central", label: "NL Central" },
  { id: "NL-West", label: "NL West" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

const headings = ["GP", "W", "L", "Win %", "RS", "RA", "Diff"];

function matches(filter: FilterId, abbreviation: string) {
  if (filter === "all") return true;
  const team = getTeamIdentity(abbreviation);
  if (!team) return false;
  const [league, division] = filter.split("-");
  return team.league === league && (!division || team.division === division);
}

function formatWinningPercentage(value: number | null) {
  if (value === null) return "--";
  return Number(value).toFixed(3).replace(/^0/, "");
}

export default function TeamSeasonTable({ rows }: { rows: TeamSeasonRow[] }) {
  const [filter, setFilter] = useState<FilterId>("all");
  const visible = rows.filter((row) => matches(filter, row.team_abbreviation));

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter by league or division"
        className="-mx-1 mb-4 flex gap-1 overflow-x-auto px-1 pb-1"
      >
        {FILTERS.map((option) => {
          const active = option.id === filter;
          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(option.id)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                active
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : "border-border text-fg-muted hover:border-border-strong hover:text-fg"
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="max-h-[32rem] overflow-auto rounded-lg border border-border">
        <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 bg-surface-raised text-xs uppercase tracking-wide text-fg-subtle">
            <tr>
              <th scope="col" className="w-10 border-b border-border py-2.5 pl-3 text-right font-semibold">#</th>
              <th scope="col" className="border-b border-border py-2.5 pl-3 pr-4 font-semibold">Team</th>
              {headings.map((heading) => (
                <th key={heading} scope="col" className="border-b border-border py-2.5 pl-3 pr-3 text-right font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border tabular-nums">
            {visible.map((row, index) => (
              <tr key={row.team_abbreviation} className="transition-colors hover:bg-surface-raised/60">
                <td className="py-2.5 pl-3 text-right text-xs text-fg-subtle">{index + 1}</td>
                <td className="py-2.5 pl-3 pr-4">
                  <Link
                    href={`/trends/team?team=${encodeURIComponent(row.team_abbreviation)}`}
                    className="rounded transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <TeamChip abbreviation={row.team_abbreviation} bare />
                  </Link>
                </td>
                <td className="py-2.5 pl-3 pr-3 text-right text-fg-muted">{row.games_played}</td>
                <td className="py-2.5 pl-3 pr-3 text-right text-fg-muted">{row.wins}</td>
                <td className="py-2.5 pl-3 pr-3 text-right text-fg-muted">{row.losses}</td>
                <td className="py-2.5 pl-3 pr-3 text-right font-medium text-fg">
                  {formatWinningPercentage(row.winning_percentage)}
                </td>
                <td className="py-2.5 pl-3 pr-3 text-right text-fg-muted">{row.runs_scored}</td>
                <td className="py-2.5 pl-3 pr-3 text-right text-fg-muted">{row.runs_allowed}</td>
                <td
                  className={cn(
                    "py-2.5 pl-3 pr-3 text-right font-semibold",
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
            {!visible.length && (
              <tr>
                <td colSpan={headings.length + 2} className="py-6 text-center text-sm text-fg-muted">
                  No teams found for this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
