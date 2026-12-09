import type { ComponentProps, ElementType, ReactNode } from "react";

import { cn } from "@/lib/cn";

type CardProps = {
  as?: ElementType;
  padding?: "none" | "sm" | "md" | "responsive";
  interactive?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<"div">, "className" | "children">;

const paddings = {
  none: "",
  sm: "p-4",
  md: "p-6",
  responsive: "p-4 sm:p-6",
};

/** Base surface for every boxed piece of content. */
export default function Card({
  as: Component = "div",
  padding = "md",
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <Component
      className={cn(
        "min-w-0 rounded-card border border-border bg-surface shadow-card",
        paddings[padding],
        interactive &&
          "transition-colors duration-150 hover:border-accent/50 hover:bg-surface-raised",
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
