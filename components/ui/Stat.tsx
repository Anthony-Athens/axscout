import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type StatDelta = {
  /** Display text, e.g. "+.021" or "3 spots". */
  label: string;
  direction: "up" | "down" | "flat";
  /** Whether "up" is good for this metric (false for ERA, WHIP, K% for hitters...). */
  higherIsBetter?: boolean;
};

type StatProps = {
  label: string;
  value: ReactNode;
  /** Unit or supporting text shown under the value. */
  helperText?: ReactNode;
  /** League rank or percentile, e.g. "8th of 30". */
  rank?: ReactNode;
  delta?: StatDelta;
  size?: "md" | "lg";
  className?: string;
};

function deltaTone({ direction, higherIsBetter = true }: StatDelta) {
  if (direction === "flat") return "text-fg-subtle";
  const good = (direction === "up") === higherIsBetter;
  return good ? "text-positive" : "text-negative";
}

const arrows = { up: "▲", down: "▼", flat: "■" } as const;

/** Bare metric (label / value / delta / rank). Wrap in a Card or use StatCard. */
export default function Stat({
  label,
  value,
  helperText,
  rank,
  delta,
  size = "md",
  className,
}: StatProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-xs font-semibold uppercase tracking-wide text-fg-subtle">{label}</p>
      <p
        className={cn(
          "mt-1.5 break-words font-bold tabular-nums tracking-tight text-fg",
          size === "lg" ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl"
        )}
      >
        {value}
      </p>
      {(delta || rank) && (
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs font-medium tabular-nums">
          {delta && (
            <span className={deltaTone(delta)}>
              <span aria-hidden="true">{arrows[delta.direction]}</span>{" "}
              <span className="sr-only">
                {delta.direction === "flat" ? "Unchanged" : delta.direction === "up" ? "Up" : "Down"}
              </span>
              {delta.label}
            </span>
          )}
          {rank && <span className="text-fg-muted">{rank}</span>}
        </p>
      )}
      {helperText && <p className="mt-1.5 text-sm text-fg-muted">{helperText}</p>}
    </div>
  );
}
