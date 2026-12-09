"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";

export type TeamFilterOption = {
  team_key: number;
  abbreviation: string;
  name: string;
};

/** Compact team picker for the sticky Team Trends sub-header. */
export default function TeamTrendsFilter({
  teams,
  selectedTeam,
}: {
  teams: TeamFilterOption[];
  selectedTeam: string;
}) {
  const router = useRouter();

  function selectTeam(team: string) {
    router.push(`/trends/team?team=${encodeURIComponent(team)}`, { scroll: false });
  }

  return (
    <form action="/trends/team" className="flex w-full items-center gap-2 sm:w-auto">
      <label htmlFor="team-filter" className="sr-only">
        Team
      </label>
      <Select
        id="team-filter"
        name="team"
        value={selectedTeam}
        disabled={!teams.length}
        onChange={(event) => selectTeam(event.target.value)}
        className="min-w-0 flex-1 sm:w-64 sm:flex-none"
      >
        {teams.map((team) => (
          <option key={team.team_key} value={team.abbreviation}>
            {team.name} ({team.abbreviation})
          </option>
        ))}
      </Select>
      <noscript>
        <Button type="submit" size="sm">
          View
        </Button>
      </noscript>
    </form>
  );
}
