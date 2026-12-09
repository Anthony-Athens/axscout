type EmptyStateProps = {
  title: string;
  description: string;
  responsive?: boolean;
};

export default function EmptyState({ title, description, responsive = false }: EmptyStateProps) {
  return (
    <div className={`${responsive ? "p-5 sm:p-8" : "p-8"} w-full min-w-0 rounded-card border border-dashed border-border-strong bg-surface/60 text-center`}>
      <h3 className="text-lg font-semibold text-fg">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-fg-muted">{description}</p>
    </div>
  );
}
