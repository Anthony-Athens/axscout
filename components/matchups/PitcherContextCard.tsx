import Link from "next/link";
import type { ReactNode } from "react";

import { mph, pct } from "@/components/matchups/format";
import PitchTypeChip from "@/components/ui/PitchTypeChip";
import SectionCard from "@/components/ui/SectionCard";
import type { MatchupPitcher } from "@/lib/data/matchups";

export default function PitcherContextCard({ pitcher, season }: { pitcher: MatchupPitcher; season: number }) {
  const rows: [string, ReactNode][] = [
    ["Archetype", pitcher.primaryArchetypeName],
    ["Confidence", pct(pitcher.archetypeConfidence)],
    ["Primary pitch", pitcher.primaryPitchType ? <PitchTypeChip key="pitch" code={pitcher.primaryPitchType} showName bare /> : "Unavailable"],
    ["Fastball velo", mph(pitcher.fastballVelocity)],
    ["Total pitches", pitcher.totalPitches.toLocaleString()],
    ["Model · features", `${pitcher.modelVersion} · ${pitcher.featureVersion}`],
  ];

  return (
    <SectionCard
      responsive
      title="Pitcher Context"
      description={`${pitcher.playerName}’s latest eligible ${season} archetype profile.`}
      action={
        <Link
          href={`/pitchers/${pitcher.mlbPlayerId}`}
          className="rounded-sm text-sm font-semibold text-accent transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Full profile →
        </Link>
      }
    >
      <dl className="divide-y divide-border border-y border-border">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-sm text-fg-muted">{label}</dt>
            <dd className="min-w-0 truncate text-right text-sm font-semibold tabular-nums text-fg">{value}</dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  );
}
