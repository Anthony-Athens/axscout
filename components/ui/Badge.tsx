import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "accent" | "highlight" | "positive" | "negative" | "warning";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-surface-raised text-fg-muted ring-border-strong",
  accent: "bg-accent/10 text-accent ring-accent/30",
  highlight: "bg-highlight/10 text-highlight ring-highlight/30",
  positive: "bg-positive/10 text-positive ring-positive/30",
  negative: "bg-negative/10 text-negative ring-negative/30",
  warning: "bg-warning/10 text-warning ring-warning/30",
};

type BadgeProps = {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
};

export default function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
