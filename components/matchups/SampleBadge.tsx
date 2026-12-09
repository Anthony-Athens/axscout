import Badge, { type BadgeTone } from "@/components/ui/Badge";
import type { MatchupSampleQuality } from "@/lib/data/matchups";

const tones: Record<MatchupSampleQuality, BadgeTone> = {
  low: "warning",
  medium: "accent",
  high: "positive",
};

/** Sample-size quality: warning (low) → accent (medium) → positive (high). */
export default function SampleBadge({
  quality,
  suffix = "sample",
  className,
}: {
  quality: MatchupSampleQuality;
  suffix?: string;
  className?: string;
}) {
  return (
    <Badge tone={tones[quality]} className={className}>
      <span className="capitalize">{quality}</span>
      {suffix && <span>{suffix}</span>}
    </Badge>
  );
}
