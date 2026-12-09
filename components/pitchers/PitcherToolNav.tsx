import Link from "next/link";

const tools = [
  { href: "#explore-pitchers", eyebrow: "Browse profiles", title: "Explore Pitchers", description: "Search, filter, and sort pitcher arsenals and archetypes.", current: true },
  { href: "/pitchers/archetypes", eyebrow: "Understand the groups", title: "Archetype Library", description: "Defining features and arsenal fingerprints for each group." },
  { href: "/pitchers/map", eyebrow: "Similarity space", title: "Pitcher Map", description: "See how pitchers relate in model coordinates." },
  { href: "/matchups", eyebrow: "Research an opponent", title: "Matchups", description: "A lineup against a pitcher’s primary archetype." },
];

/** Entry cards for the pitcher tools. Two-up on phones so they stay above the fold. */
export default function PitcherToolNav() {
  return (
    <nav aria-label="Pitcher archetype tools" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {tools.map((tool) => (
        <Link
          key={tool.href}
          href={tool.href}
          aria-current={tool.current ? "page" : undefined}
          className={
            tool.current
              ? "rounded-card border border-accent/40 bg-accent/10 p-3 transition-colors duration-150 hover:border-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:p-5"
              : "rounded-card border border-border bg-surface p-3 shadow-card transition-colors duration-150 hover:border-accent/60 hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:p-5"
          }
        >
          <span className={`hidden text-xs font-semibold uppercase tracking-wide sm:block ${tool.current ? "text-accent" : "text-fg-subtle"}`}>
            {tool.eyebrow}
          </span>
          <span className="block text-sm font-bold text-fg sm:mt-2 sm:text-lg">{tool.title}</span>
          <span className="mt-1 hidden text-sm leading-6 text-fg-muted sm:block">{tool.description}</span>
        </Link>
      ))}
    </nav>
  );
}
