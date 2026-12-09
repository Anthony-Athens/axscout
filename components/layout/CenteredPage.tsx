import type { ReactNode } from "react";

import AxMark from "@/components/brand/AxMark";
import Card from "@/components/ui/Card";
import { cn } from "@/lib/cn";

const widths = {
  sm: "max-w-md",
  md: "max-w-2xl",
  prose: "max-w-[70ch]",
};

/**
 * Centered single-column layout for auth, account, contact, and legal pages:
 * Ax mark, eyebrow, title, and description over one card (or over bare
 * children when `bare`), with an optional footer line below.
 */
export default function CenteredPage({
  label,
  title,
  description,
  size = "sm",
  bare = false,
  footer,
  children,
}: {
  label?: string;
  title: string;
  description?: ReactNode;
  size?: keyof typeof widths;
  bare?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={cn("mx-auto w-full py-2 sm:py-8", widths[size])}>
      <header className="text-center">
        <AxMark className="mx-auto h-10 w-10" />
        {label && (
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-accent">{label}</p>
        )}
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">{title}</h1>
        {description && (
          <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-fg-muted">{description}</p>
        )}
      </header>

      {bare ? (
        <div className="mt-8 space-y-4">{children}</div>
      ) : (
        <Card padding="responsive" className="mt-8">
          {children}
        </Card>
      )}

      {footer && <div className="mt-6 text-center text-sm text-fg-muted">{footer}</div>}
    </div>
  );
}
