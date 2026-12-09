"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import Button, { buttonClasses } from "@/components/ui/Button";
import { Input, Label, Select } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import {
  DEFAULT_MIN_PITCHES,
  MIN_PITCH_OPTIONS,
  type PitcherExplorerSearch,
} from "@/lib/pitcher-explorer";

type Props = {
  filters: PitcherExplorerSearch;
  seasons: number[];
  teams: { abbreviation: string; name: string }[];
  archetypes: { id: string; name: string }[];
  hasHandedness: boolean;
  activeCount: number;
};

/**
 * One toolbar row on desktop; a "Filters" bottom sheet on phones. It is a
 * plain GET form, so it works without JavaScript and results stay linkable.
 * Sorting lives on the table headers, so the current sort is carried along.
 */
export default function PitcherFilters({ filters, seasons, teams, archetypes, hasHandedness, activeCount }: Props) {
  const [open, setOpen] = useState(false);
  const sheetId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <form action="/pitchers" className="space-y-3">
      {filters.sort && <input type="hidden" name="sort" value={filters.sort} />}
      {filters.dir && <input type="hidden" name="dir" value={filters.dir} />}

      <div className="flex gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Search pitchers</span>
          <Input name="q" type="search" defaultValue={filters.q} placeholder="Search pitcher" />
        </label>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={sheetId}
          onClick={() => setOpen(true)}
          className={buttonClasses({ variant: "secondary", size: "sm", className: "shrink-0 lg:hidden" })}
        >
          Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-accent/15 px-1.5 text-xs tabular-nums text-accent">{activeCount}</span>
          )}
        </button>
        <Button type="submit" size="sm" className="shrink-0 lg:hidden">
          Go
        </Button>
      </div>

      {open && (
        <div aria-hidden="true" className="fixed inset-0 z-40 bg-bg/70 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />
      )}

      <div
        id={sheetId}
        role={open ? "dialog" : undefined}
        aria-modal={open ? true : undefined}
        aria-label={open ? "Pitcher filters" : undefined}
        className={cn(
          "lg:static lg:z-auto lg:flex lg:flex-wrap lg:items-end lg:gap-3 lg:rounded-card lg:border lg:border-border lg:bg-surface lg:p-4 lg:shadow-card",
          open
            ? "fixed inset-x-0 bottom-0 z-50 max-h-[85vh] space-y-4 overflow-y-auto rounded-t-2xl border-t border-border-strong bg-surface p-5 pb-8 shadow-popover lg:max-h-none lg:space-y-0 lg:overflow-visible"
            : "hidden"
        )}
      >
        <div className="flex items-center justify-between lg:hidden">
          <p className="text-base font-semibold text-fg">Filters</p>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            className={buttonClasses({ variant: "ghost", size: "sm" })}
          >
            Close
          </button>
        </div>

        <Label className="lg:w-32">
          <span>Season</span>
          <Select name="season" defaultValue={filters.season ?? ""}>
            <option value="">All seasons</option>
            {seasons.map((season) => <option key={season}>{season}</option>)}
          </Select>
        </Label>
        <Label className="lg:w-48">
          <span>Team</span>
          <Select name="team" defaultValue={filters.team ?? ""}>
            <option value="">All teams</option>
            {teams.map((team) => <option key={team.abbreviation} value={team.abbreviation}>{team.name} ({team.abbreviation})</option>)}
          </Select>
        </Label>
        <Label className="lg:w-52">
          <span>Archetype</span>
          <Select name="archetype" defaultValue={filters.archetype ?? ""}>
            <option value="">All archetypes</option>
            {archetypes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </Select>
        </Label>
        {hasHandedness && (
          <Label className="lg:w-28">
            <span>Throws</span>
            <Select name="throws" defaultValue={filters.throws ?? ""}>
              <option value="">Both</option>
              <option value="R">Right</option>
              <option value="L">Left</option>
            </Select>
          </Label>
        )}
        <Label className="lg:w-32">
          <span title="Statcast-tracked pitches used in the archetype model">Min. pitches</span>
          <Select name="minPitches" defaultValue={filters.minPitches ?? DEFAULT_MIN_PITCHES}>
            {MIN_PITCH_OPTIONS.map((value) => <option key={value} value={value}>{value}+</option>)}
          </Select>
        </Label>

        <div className="flex gap-2 pt-1 lg:ml-auto lg:pt-0">
          <Link
            href="/pitchers#explore-pitchers"
            onClick={() => setOpen(false)}
            className={buttonClasses({ variant: "ghost", size: "sm", className: "flex-1 lg:flex-none" })}
          >
            Reset
          </Link>
          <Button type="submit" size="sm" className="flex-1 lg:flex-none">
            Apply filters
          </Button>
        </div>
      </div>
    </form>
  );
}
