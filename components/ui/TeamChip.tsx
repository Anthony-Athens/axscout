import { cn } from "@/lib/cn";
import { getTeamIdentity, normalizeTeamAbbreviation } from "@/lib/team-colors";

type TeamChipProps = {
  abbreviation: string | null | undefined;
  /** Show the full team name after the abbreviation. */
  showName?: boolean;
  size?: "sm" | "md" | "lg";
  /** Render without the pill background (inline in text or tables). */
  bare?: boolean;
  className?: string;
};

const dotSizes = { sm: "h-2.5 w-2.5", md: "h-3 w-3", lg: "h-4 w-4" };
const textSizes = { sm: "text-xs", md: "text-sm", lg: "text-base" };

/** Team-color dot (primary | secondary halves) next to the abbreviation. */
export function TeamDot({
  abbreviation,
  size = "md",
  className,
}: Pick<TeamChipProps, "abbreviation" | "size" | "className">) {
  const team = getTeamIdentity(abbreviation);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block shrink-0 rounded-full ring-1 ring-inset ring-fg/20",
        !team && "bg-border-strong",
        dotSizes[size],
        className
      )}
      style={
        team
          ? {
              background: `linear-gradient(135deg, ${team.primary} 0 50%, ${team.secondary} 50% 100%)`,
            }
          : undefined
      }
    />
  );
}

export default function TeamChip({
  abbreviation,
  showName = false,
  size = "md",
  bare = false,
  className,
}: TeamChipProps) {
  const team = getTeamIdentity(abbreviation);
  const label = team?.abbreviation ?? (normalizeTeamAbbreviation(abbreviation) || "TBD");

  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 font-semibold text-fg",
        textSizes[size],
        !bare && "rounded-full border border-border bg-surface-raised px-2 py-0.5",
        className
      )}
      title={team?.name}
    >
      <TeamDot abbreviation={abbreviation} size={size} />
      <span className="tabular-nums">{label}</span>
      {showName && team && (
        <span className="truncate font-normal text-fg-muted">{team.name}</span>
      )}
    </span>
  );
}
