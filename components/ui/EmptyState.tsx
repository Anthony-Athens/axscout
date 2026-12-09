import { ButtonLink } from "@/components/ui/Button";
import Icon, { type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type EmptyStateProps = {
  title: string;
  description: string;
  responsive?: boolean;
  /** Defaults to a neutral inbox icon. */
  icon?: IconName;
  /** Optional primary action, e.g. reset filters or go to another tool. */
  action?: { label: string; href: string };
  className?: string;
};

export default function EmptyState({
  title,
  description,
  responsive = false,
  icon = "inbox",
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        responsive ? "p-5 sm:p-8" : "p-8",
        "w-full min-w-0 rounded-card border border-dashed border-border-strong bg-surface/60 text-center",
        className
      )}
    >
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-surface-raised text-fg-subtle ring-1 ring-inset ring-border-strong">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <h3 className="mt-4 text-lg font-semibold text-fg">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-fg-muted">{description}</p>
      {action && (
        <ButtonLink href={action.href} size="sm" className="mt-5">
          {action.label}
        </ButtonLink>
      )}
    </div>
  );
}
