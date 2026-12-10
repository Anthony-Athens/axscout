import type { ReactNode } from "react";

import type {
  BatterArchetypeMatchup,
  MatchupSort,
  TeamArchetypeMatchup,
} from "@/lib/data/archetype-matchups";
import { MISSING, num, pct } from "@/lib/format";

type SampleQuality = TeamArchetypeMatchup["sampleQuality"];

const qualityClass: Record<SampleQuality, string> = {
  low: "bg-warning/10 text-warning ring-1 ring-inset ring-warning/30",
  medium: "bg-accent/10 text-accent ring-1 ring-inset ring-accent/30",
  high: "bg-positive/10 text-positive ring-1 ring-inset ring-positive/30",
};

const options: { value: MatchupSort; label: string }[] = [
  { value: "best_ops", label: "Best OPS" },
  { value: "worst_ops", label: "Worst OPS" },
  { value: "highest_xwoba", label: "Highest xwOBA" },
  { value: "lowest_strikeout", label: "Lowest strikeout rate" },
];

const cell = "px-3 py-3";

function SortForm({
  name,
  value,
  otherName,
  otherValue,
}: {
  name: string;
  value: MatchupSort;
  otherName: string;
  otherValue: MatchupSort;
}) {
  return (
    <form className="flex gap-2">
      <input type="hidden" name={otherName} value={otherValue} />
      <select
        name={name}
        defaultValue={value}
        aria-label={`Sort ${name === "teamSort" ? "teams" : "batters"}`}
        className="rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-sm text-fg focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button className="rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm font-semibold text-fg transition-colors hover:border-accent/60 hover:bg-surface-raised">
        Sort
      </button>
    </form>
  );
}

function SampleBadge({ quality }: { quality: SampleQuality }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${qualityClass[quality]}`}>
      {quality}
    </span>
  );
}

function MatchupSection({
  title,
  description,
  sortForm,
  headings,
  minWidth,
  emptyText,
  children,
}: {
  title: string;
  description: string;
  sortForm: ReactNode;
  headings: string[];
  /** Tailwind min-width class for the table, so it scrolls instead of squashing. */
  minWidth: string;
  emptyText: string;
  /** Table rows; null when there is no data. */
  children: ReactNode[] | null;
}) {
  return (
    <section className="rounded-card border border-border bg-surface p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-fg">{title}</h2>
          <p className="mt-1 text-sm text-fg-muted">{description}</p>
        </div>
        {sortForm}
      </div>
      {children?.length ? (
        <div className="mt-5 overflow-x-auto">
          <table className={`${minWidth} text-left text-sm`}>
            <thead className="border-b border-border bg-surface-raised text-fg-subtle">
              <tr>
                {headings.map((heading) => (
                  <th key={heading} className={`${cell} font-semibold`}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border tabular-nums text-fg-muted">{children}</tbody>
          </table>
        </div>
      ) : (
        <p className="mt-5 rounded-lg border border-dashed border-border-strong p-6 text-center text-sm text-fg-muted">
          {emptyText}
        </p>
      )}
    </section>
  );
}

export default function ArchetypeMatchupTables({
  teams,
  batters,
  teamSort,
  batterSort,
}: {
  teams: TeamArchetypeMatchup[];
  batters: BatterArchetypeMatchup[];
  teamSort: MatchupSort;
  batterSort: MatchupSort;
}) {
  return (
    <div className="space-y-8">
      <MatchupSection
        title="Teams vs This Archetype"
        description="Team offense aggregated against every modeled pitcher in this archetype."
        sortForm={<SortForm name="teamSort" value={teamSort} otherName="batterSort" otherValue={batterSort} />}
        headings={["Team", "PA", "OPS", "xwOBA", "K%", "BB%", "Hard-hit", "Sample"]}
        minWidth="min-w-[880px]"
        emptyText="Team matchup data is not available for this archetype yet."
      >
        {teams.length
          ? teams.map((row) => (
              <tr key={row.teamAbbreviation}>
                <td className={`${cell} font-semibold text-fg`}>
                  {row.teamName}
                  <span className="ml-2 text-xs text-fg-subtle">{row.teamAbbreviation}</span>
                </td>
                <td className={cell}>{row.plateAppearances}</td>
                <td className={cell}>{num(row.ops, 3)}</td>
                <td className={cell}>{num(row.xwoba, 3)}</td>
                <td className={cell}>{pct(row.strikeoutRate)}</td>
                <td className={cell}>{pct(row.walkRate)}</td>
                <td className={cell}>{pct(row.hardHitRate)}</td>
                <td className={cell}>
                  <SampleBadge quality={row.sampleQuality} />
                </td>
              </tr>
            ))
          : null}
      </MatchupSection>

      <MatchupSection
        title="Batters vs This Archetype"
        description="Individual results are descriptive and can be noisy in limited samples."
        sortForm={<SortForm name="batterSort" value={batterSort} otherName="teamSort" otherValue={teamSort} />}
        headings={["Batter", "Team", "PA", "OPS", "xwOBA", "HR", "K%", "BB%", "Sample"]}
        minWidth="min-w-[900px]"
        emptyText="Batter matchup data is not available for this archetype yet."
      >
        {batters.length
          ? batters.map((row) => (
              <tr key={row.mlbBatterId}>
                <td className={`${cell} font-semibold text-fg`}>{row.fullName}</td>
                <td className={cell}>{row.teamAbbreviation ?? MISSING}</td>
                <td className={cell}>{row.plateAppearances}</td>
                <td className={cell}>{num(row.ops, 3)}</td>
                <td className={cell}>{num(row.xwoba, 3)}</td>
                <td className={cell}>{row.homeRuns}</td>
                <td className={cell}>{pct(row.strikeoutRate)}</td>
                <td className={cell}>{pct(row.walkRate)}</td>
                <td className={cell}>
                  <SampleBadge quality={row.sampleQuality} />
                </td>
              </tr>
            ))
          : null}
      </MatchupSection>

      <aside className="rounded-card border border-warning/30 bg-warning/10 p-5 text-sm leading-6 text-fg-muted">
        Small matchup samples are descriptive, not predictive. “Low” and “medium” quality rows should be
        interpreted cautiously, and even “high” quality does not isolate park, count, handedness, pitcher
        quality, or era effects.
      </aside>
    </div>
  );
}
