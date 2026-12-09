import Link from "next/link";

import PitchTypeChip from "@/components/ui/PitchTypeChip";
import type { PitcherProfile } from "@/lib/data/pitchers";
import { pct } from "@/lib/format";

/** Linked card for one pitcher in an archetype's membership list. */
export default function ArchetypeMemberCard({ pitcher }: { pitcher: PitcherProfile }) {
  const confidence =
    pitcher.archetypeProbability === null
      ? "confidence unavailable"
      : `${pct(pitcher.archetypeProbability)} confidence`;

  return (
    <Link
      href={`/pitchers/${pitcher.mlbPlayerId}`}
      className="rounded-lg border border-border bg-surface-raised/40 p-4 font-semibold text-fg transition-colors hover:border-accent/60 hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <span className="flex items-center justify-between gap-2">
        <span className="min-w-0 truncate">{pitcher.fullName}</span>
        {pitcher.primaryPitchType ? <PitchTypeChip code={pitcher.primaryPitchType} /> : null}
      </span>
      <span className="mt-1 block text-xs font-normal text-fg-subtle">
        {pitcher.totalPitches} pitches · {confidence}
      </span>
    </Link>
  );
}
