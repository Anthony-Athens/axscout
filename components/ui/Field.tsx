import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

export const controlClasses =
  "w-full rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-sm text-fg placeholder:text-fg-subtle transition-colors duration-150 hover:border-fg-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-negative";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(controlClasses, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(controlClasses, "leading-6", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(controlClasses, "pr-8", className)} {...props} />;
}

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn("block space-y-1.5 text-sm font-semibold text-fg-muted", className)}
      {...props}
    />
  );
}

export function FieldHint({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return (
    <span
      className={cn(
        "block text-xs font-normal leading-5",
        error ? "text-negative" : "text-fg-subtle"
      )}
    >
      {children}
    </span>
  );
}
