import { cn } from "@/lib/cn";
import { pct } from "@/lib/format";
import { TeamDot } from "@/components/ui/TeamChip";

const formatPercent = (value: number) => pct(value, 0);

type WinProbabilityBarProps = {
  awayTeam: string;
  homeTeam: string;
  away: number | null;
  home: number | null;
  /** Team the model favors; its segment is drawn in the accent color. */
  favored: string | null;
};

/** Horizontal bar split between the two clubs' win probabilities. */
export default function WinProbabilityBar({
  awayTeam,
  homeTeam,
  away,
  home,
  favored,
}: WinProbabilityBarProps) {
  if (away === null || home === null) {
    return <p className="text-xs text-fg-subtle">Win probability unavailable</p>;
  }

  const awayShare = Math.min(Math.max(away / (away + home), 0), 1) * 100;
  const awayFavored = favored === awayTeam;
  const homeFavored = favored === homeTeam;

  return (
    <div>
      <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
        <span className={cn("inline-flex items-center gap-1.5", awayFavored ? "text-fg" : "text-fg-muted")}>
          <TeamDot abbreviation={awayTeam} size="sm" />
          {awayTeam} {formatPercent(away)}
        </span>
        <span className={cn("inline-flex items-center gap-1.5", homeFavored ? "text-fg" : "text-fg-muted")}>
          {formatPercent(home)} {homeTeam}
          <TeamDot abbreviation={homeTeam} size="sm" />
        </span>
      </div>
      <div
        className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-surface-raised"
        role="img"
        aria-label={`Win probability: ${awayTeam} ${formatPercent(away)}, ${homeTeam} ${formatPercent(home)}`}
      >
        <div
          className={cn("h-full", awayFavored ? "bg-accent" : "bg-border-strong")}
          style={{ width: `${awayShare}%` }}
        />
        <div className="h-full w-0.5 bg-surface" />
        <div className={cn("h-full flex-1", homeFavored ? "bg-accent" : "bg-border-strong")} />
      </div>
    </div>
  );
}
