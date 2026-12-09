import Link from "next/link";

import Badge from "@/components/ui/Badge";
import PitchTypeChip from "@/components/ui/PitchTypeChip";
import TeamChip from "@/components/ui/TeamChip";
import type { PitchArsenalRow, PitcherProfile } from "@/lib/data/pitchers";
import { formatNum, formatPct, formatRate } from "@/lib/pitcher-explorer";

const handLabel = (throws: string | null) =>
  throws === "R" ? "Right-handed" : throws === "L" ? "Left-handed" : null;

/** Profile header band: identity, archetype, arsenal chips, and key numbers. */
export default function PitcherProfileHeader({
  profile,
  arsenal,
}: {
  profile: PitcherProfile;
  arsenal: PitchArsenalRow[];
}) {
  const hand = handLabel(profile.throws);
  const pitches = [...arsenal].sort((a, b) => (b.usageRate ?? 0) - (a.usageRate ?? 0));
  const stats: [string, string][] = [
    ["FB velo", profile.fastballVelocity === null ? "—" : `${formatNum(profile.fastballVelocity)} mph`],
    ["Whiff", formatPct(profile.overallWhiffRate)],
    ["CSW", formatPct(profile.overallCswRate)],
    ["xwOBA", formatRate(profile.overallXwobaAllowed)],
    ["Confidence", formatPct(profile.archetypeProbability)],
    ["Pitches", profile.totalPitches.toLocaleString()],
  ];

  return (
    <header className="relative overflow-hidden rounded-card border border-border bg-surface shadow-card">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-accent/10 to-transparent" />
      <div className="relative p-4 sm:p-6">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          <Link href="/pitchers" className="rounded-sm hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            Pitchers
          </Link>
          <span aria-hidden="true" className="px-1.5 text-fg-subtle">/</span>
          <span className="text-fg-subtle">Profile</span>
        </nav>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h1 className="break-words text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">{profile.fullName}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {profile.teamAbbreviation && <TeamChip abbreviation={profile.teamAbbreviation} showName />}
              {hand && <Badge>{hand}</Badge>}
              {profile.archetypeSlug && profile.archetypeName ? (
                <Link
                  href={`/pitchers/archetypes/${profile.archetypeSlug}`}
                  className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Badge tone="accent" className="transition-colors hover:bg-accent/20">
                    {profile.archetypeName} →
                  </Badge>
                </Link>
              ) : (
                <Badge>{profile.archetypeName ?? "Unassigned archetype"}</Badge>
              )}
            </div>
          </div>
          <p className="text-xs text-fg-subtle">
            {profile.periodStart} – {profile.periodEnd}
          </p>
        </div>

        {pitches.length > 0 && (
          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-fg-subtle">Arsenal</p>
            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Arsenal by usage">
              {pitches.map((pitch) => (
                <li key={pitch.pitchType}>
                  <PitchTypeChip
                    code={pitch.pitchType}
                    name={pitch.pitchName}
                    showName
                    value={pitch.usageRate === null ? undefined : `${Math.round(pitch.usageRate * 100)}%`}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}

        <dl className="mt-5 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-6">
          {stats.map(([label, value]) => (
            <div key={label} className="min-w-0 bg-surface-raised px-3 py-2.5">
              <dt className="truncate text-[11px] font-semibold uppercase tracking-wide text-fg-subtle">{label}</dt>
              <dd className="mt-0.5 truncate font-mono text-sm font-semibold tabular-nums text-fg sm:text-base">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}
