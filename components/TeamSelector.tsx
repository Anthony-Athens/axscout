"use client";

import { useState, useTransition } from "react";

import { toggleFavoriteTeam } from "@/app/dashboard/actions";

type Team = {
  id: number;
  abbreviation: string;
  name: string;
  league: string | null;
  division: string | null;
};

type TeamSelectorProps = {
  teams: Team[];
  favoriteTeamIds: number[];
  isLoggedIn: boolean;
};

export default function TeamSelector({
  teams,
  favoriteTeamIds,
  isLoggedIn,
}: TeamSelectorProps) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function updateFavorite(teamId: number, isFavorite: boolean) {
    setError(null);
    startTransition(async () => {
      const result = await toggleFavoriteTeam(teamId, isFavorite);
      setError(result?.error ?? null);
    });
  }

  return (
    <div>
      {error && (
        <p role="alert" className="mb-4 text-sm text-negative">
          {error}
        </p>
      )}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {teams.map((team) => {
          const isFavorite = favoriteTeamIds.includes(team.id);

          return (
            <button
              type="button"
              key={team.id}
              disabled={!isLoggedIn || pending}
              aria-pressed={isFavorite}
              onClick={() => updateFavorite(team.id, isFavorite)}
              className={`rounded-lg border p-4 text-left transition ${
                isFavorite
                  ? "border-accent bg-accent/10"
                  : "border-border bg-surface-raised/40 hover:border-accent/60 hover:bg-surface-raised"
              } ${!isLoggedIn || pending ? "cursor-wait opacity-60" : ""}`}
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold text-fg">{team.name}</p>
                <span className="rounded bg-accent/10 px-2 py-1 text-xs font-semibold text-accent">
                  {team.abbreviation}
                </span>
              </div>

              <p className="mt-2 text-sm text-fg-muted">
                {team.league} {team.division}
              </p>

              <p className="mt-3 text-xs text-fg-subtle">
                {isFavorite ? "Selected" : "Click to select"}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
