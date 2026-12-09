import { cn } from "@/lib/cn";

/**
 * Ax monogram: a thin "A" whose right leg runs into an accent "x".
 * Path data is shared with app/icon.svg and app/apple-icon.tsx.
 */
export const AX_PATHS = {
  a: "M9 54 L27 10 L44 51 M16.5 36 L37 36",
  x: "M39 37 L55 55 M55 37 L39 55",
} as const;

type AxMarkProps = {
  className?: string;
  title?: string;
};

export default function AxMark({ className, title }: AxMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-8 w-8", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path d={AX_PATHS.a} className="stroke-fg" />
      <path d={AX_PATHS.x} className="stroke-accent" />
    </svg>
  );
}
