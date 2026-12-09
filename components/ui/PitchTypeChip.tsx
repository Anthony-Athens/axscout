import { cn } from "@/lib/cn";
import { pitchTypeColor, pitchTypeName } from "@/lib/chart-theme";

/** Small color swatch for a pitch type. Decorative; pair with a label. */
export function PitchTypeDot({ code, className }: { code: string | null | undefined; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-inset ring-fg/20", className)}
      style={{ backgroundColor: pitchTypeColor(code) }}
    />
  );
}

type PitchTypeChipProps = {
  code: string | null | undefined;
  /** Name from the data (e.g. "4-Seam Fastball"); falls back to a built-in name. */
  name?: string | null;
  /** Show the pitch name after the code. */
  showName?: boolean;
  /** Optional trailing value, e.g. usage "34%". */
  value?: string;
  bare?: boolean;
  className?: string;
};

/**
 * Pitch-type pill: colored dot + code (+ name/value). The color comes from
 * `PITCH_TYPE_COLORS` in lib/chart-theme.ts so it matches every chart.
 */
export default function PitchTypeChip({
  code,
  name,
  showName = false,
  value,
  bare = false,
  className,
}: PitchTypeChipProps) {
  const label = (code ?? "").toUpperCase() || "—";
  const fullName = pitchTypeName(code, name);
  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold text-fg",
        !bare && "rounded-full border border-border bg-surface-raised px-2 py-0.5",
        className
      )}
      title={fullName}
    >
      <PitchTypeDot code={code} />
      <span className="font-mono">{label}</span>
      {showName && <span className="truncate font-normal text-fg-muted">{fullName}</span>}
      {value && <span className="font-normal tabular-nums text-fg-muted">{value}</span>}
      {!showName && <span className="sr-only"> ({fullName})</span>}
    </span>
  );
}

export type PitchMixItem = { code: string; name?: string | null; share: number };

/**
 * Arsenal "fingerprint": a single stacked bar of usage by pitch-type color,
 * plus a legend. Shares are 0–1 and need not sum to exactly 1.
 */
export function PitchMixBar({
  items,
  label,
  showLegend = true,
  className,
}: {
  items: PitchMixItem[];
  /** Accessible description of what the bar shows. */
  label: string;
  showLegend?: boolean;
  className?: string;
}) {
  const visible = items.filter((item) => item.share > 0).sort((a, b) => b.share - a.share);
  const total = visible.reduce((sum, item) => sum + item.share, 0) || 1;
  if (!visible.length) return null;

  return (
    <figure className={cn("min-w-0", className)}>
      <div
        role="img"
        aria-label={`${label}: ${visible
          .map((item) => `${pitchTypeName(item.code, item.name)} ${Math.round((item.share / total) * 100)}%`)
          .join(", ")}`}
        className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-raised"
      >
        {visible.map((item) => (
          <span
            key={item.code}
            className="h-full border-r border-surface last:border-r-0"
            style={{ width: `${(item.share / total) * 100}%`, backgroundColor: pitchTypeColor(item.code) }}
          />
        ))}
      </div>
      {showLegend && (
        <figcaption className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-fg-muted">
          {visible.slice(0, 6).map((item) => (
            <span key={item.code} className="inline-flex items-center gap-1">
              <PitchTypeDot code={item.code} className="h-2 w-2" />
              <span className="font-mono font-semibold text-fg">{item.code.toUpperCase()}</span>
              <span className="tabular-nums">{Math.round((item.share / total) * 100)}%</span>
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}
