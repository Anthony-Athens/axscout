type PageHeaderProps = {
  label?: string;
  title: string;
  description?: string;
  responsive?: boolean;
};

export default function PageHeader({
  label,
  title,
  description,
  responsive = false,
}: PageHeaderProps) {
  return (
    <div className={`${responsive ? "mb-5 sm:mb-8" : "mb-8"} max-w-3xl`}>
      {label && (
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          {label}
        </p>
      )}

      <h1 className={`${responsive ? "text-3xl md:text-4xl" : "text-3xl sm:text-4xl md:text-5xl"} font-extrabold tracking-tight text-fg`}>
        {title}
      </h1>

      {description && (
        <p className={`${responsive ? "mt-3 text-base md:mt-4 md:text-lg" : "mt-4 text-base sm:text-lg"} leading-7 text-fg-muted`}>{description}</p>
      )}
    </div>
  );
}
