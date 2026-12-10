import Link from "next/link";
import { Suspense } from "react";

import AxMark from "@/components/brand/AxMark";
import PredictionCard from "@/components/predictions/PredictionCard";
import { PredictionCardSkeleton } from "@/components/predictions/PredictionCardSkeleton";
import JsonLd from "@/components/seo/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Icon, { type IconName } from "@/components/ui/Icon";
import { Skeleton } from "@/components/ui/Skeleton";
import { getModelAccuracy, getUpcomingPredictionItems, pickTopLeans } from "@/lib/data/predictions";
import { createPageMetadata } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site";
import { createPublicClient } from "@/lib/supabase/public";

// Prerendered and rebuilt in the background at most every 5 minutes instead of
// on every request. Nothing here is per-user, so it reads with the cookie-free
// public client; the navbar's signed-in state is handled in the browser.
export const revalidate = 300;

const description =
  "Explore MLB team trends, player analytics, scouting reports, predictions, injuries, expected starters, and market-aware baseball insights with AXScout.";

const pageMetadata = createPageMetadata({
  title: "Baseball Intelligence Platform",
  description,
  path: "/",
});

export const metadata = {
  ...pageMetadata,
  title: { absolute: "Baseball Intelligence Platform | AXScout" },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "AXScout",
      url: SITE_URL,
      description,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "AXScout",
      url: SITE_URL,
      description: "A baseball intelligence platform for MLB analytics.",
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#application`,
      name: "AXScout",
      url: SITE_URL,
      description,
      applicationCategory: "SportsApplication",
      operatingSystem: "Web",
      isAccessibleForFree: true,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

const features: { title: string; description: string; href: string; icon: IconName }[] = [
  {
    title: "Predictions",
    description: "Explainable game leans with win probabilities, market edge, and tracked accuracy.",
    href: "/predictions",
    icon: "target",
  },
  {
    title: "Team Trends",
    description: "Season and last-14 form, league ranks, and weekly offense and pitching charts.",
    href: "/trends/team",
    icon: "trend",
  },
  {
    title: "Player Trends",
    description: "Season snapshots and weekly Statcast lines for hitters and pitchers.",
    href: "/trends/individual",
    icon: "chart",
  },
  {
    title: "Scouting Reports",
    description: "Two clubs side by side with an advantage column, starters, injuries, and exports.",
    href: "/scouting-report",
    icon: "file",
  },
  {
    title: "Pitcher Archetypes",
    description: "Pitchers grouped by arsenal shape, with pitch-mix fingerprints and similar arms.",
    href: "/pitchers",
    icon: "layers",
  },
  {
    title: "Matchups",
    description: "How a lineup has hit against a starter’s archetype, batter by batter.",
    href: "/matchups",
    icon: "users",
  },
];

const dataSources = [
  "MLB schedule & results",
  "Statcast via pybaseball",
  "Probable starters & injuries",
  "Market moneylines",
  "Daily warehouse refresh",
];

async function ModelAccuracyStat() {
  const supabase = createPublicClient();
  const accuracy = await getModelAccuracy(supabase);
  return (
    <>
      <dd className="font-mono text-3xl font-bold tabular-nums text-fg">
        {accuracy ? `${Math.round(accuracy.accuracy * 100)}%` : "--"}
      </dd>
      <dd className="mt-1 text-xs text-fg-subtle">
        {accuracy ? `${accuracy.scored.toLocaleString("en-US")} games graded`: "Tracking starts with the next slate"}
      </dd>
    </>
  );
}

async function TopLeans() {
  const supabase = createPublicClient();
  const items = await getUpcomingPredictionItems(supabase, 30);
  const leans = pickTopLeans(items, 3);

  if (!leans.length) {
    return (
      <EmptyState
        icon="calendar"
        title="No leans on the board yet"
        description="Predictions appear once the next slate’s probable starters and lines are in. Check the dashboard for today’s games."
        action={{ label: "View dashboard", href: "/dashboard" }}
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {leans.map(({ prediction, context }) => (
        <PredictionCard key={prediction.mlb_game_pk} prediction={prediction} context={context} />
      ))}
    </div>
  );
}

function TopLeansFallback() {
  return (
    <div role="status" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <span className="sr-only">Loading today’s top leans…</span>
      <PredictionCardSkeleton />
      <div className="hidden md:block"><PredictionCardSkeleton /></div>
      <div className="hidden xl:block"><PredictionCardSkeleton /></div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="space-y-12 sm:space-y-16">
      <JsonLd data={structuredData} />

      <section
        aria-labelledby="hero-heading"
        className="relative -mt-2 overflow-hidden rounded-card border border-border bg-surface px-5 py-10 shadow-card sm:px-10 sm:py-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-highlight/10 blur-3xl"
        />
        <AxMark
          className="pointer-events-none absolute -right-6 bottom-0 hidden h-64 w-64 opacity-[0.07] lg:block"
        />

        <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.6fr)] lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <AxMark className="h-10 w-10" />
              <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-accent ring-1 ring-inset ring-accent/30">
                Beta
              </span>
            </div>
            <h1
              id="hero-heading"
              className="mt-6 max-w-3xl text-4xl font-extrabold tracking-tight text-fg sm:text-5xl lg:text-6xl"
            >
              Baseball intelligence for <span className="text-accent">every matchup</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-fg-muted sm:text-lg">
              AXScout turns MLB results, Statcast signals, and market lines into explainable leans, team and player
              trends, and scouting reports you can read in a minute.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/predictions">See today’s leans</ButtonLink>
              <ButtonLink href="/dashboard" variant="secondary">
                Open dashboard
              </ButtonLink>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <div className="rounded-card border border-border bg-surface-raised/70 p-4 backdrop-blur">
              <dt className="text-xs font-semibold uppercase tracking-wide text-fg-subtle">Model accuracy</dt>
              <Suspense
                fallback={
                  <dd>
                    <Skeleton className="mt-1 h-9 w-20" />
                    <Skeleton className="mt-2 h-3 w-28" />
                  </dd>
                }
              >
                <ModelAccuracyStat />
              </Suspense>
            </div>
            <div className="rounded-card border border-border bg-surface-raised/70 p-4 backdrop-blur">
              <dt className="text-xs font-semibold uppercase tracking-wide text-fg-subtle">Data refresh</dt>
              <dd className="font-mono text-3xl font-bold text-fg">Daily</dd>
              <dd className="mt-1 text-xs text-fg-subtle">Scheduled warehouse pipeline</dd>
            </div>
          </dl>
        </div>
      </section>

      <section aria-labelledby="leans-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-highlight">Live preview</p>
            <h2 id="leans-heading" className="mt-1 text-2xl font-bold tracking-tight text-fg">
              Today’s top leans
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              The strongest AXScout leans on the next slate, ranked by confidence and edge vs. the market.
            </p>
          </div>
          <Link
            href="/predictions"
            className="rounded-sm text-sm font-semibold text-accent transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            All predictions →
          </Link>
        </div>
        <Suspense fallback={<TopLeansFallback />}>
          <TopLeans />
        </Suspense>
        <p className="mt-3 text-xs text-fg-subtle">
          Experimental. For informational and entertainment purposes only — not betting advice.
        </p>
      </section>

      <section aria-labelledby="features-heading">
        <h2 id="features-heading" className="text-2xl font-bold tracking-tight text-fg">
          Everything in one scouting desk
        </h2>
        <p className="mt-1 text-sm text-fg-muted">The core workflows available across the AXScout beta.</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {features.map((feature) => (
            <li key={feature.title}>
              <Link
                href={feature.href}
                className="group flex h-full gap-4 rounded-card border border-border bg-surface p-5 shadow-card transition-colors duration-150 hover:border-accent/50 hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent ring-1 ring-inset ring-accent/25">
                  <Icon name={feature.icon} />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1 font-semibold text-fg">
                    {feature.title}
                    <span aria-hidden="true" className="text-fg-subtle transition-transform duration-150 group-hover:translate-x-0.5">
                      →
                    </span>
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-fg-muted">{feature.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="sources-heading"
        className="flex flex-col gap-4 rounded-card border border-border bg-surface/60 p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <h2 id="sources-heading" className="text-sm font-semibold uppercase tracking-wide text-fg-subtle">
          Built on
        </h2>
        <ul className="flex flex-wrap gap-2">
          {dataSources.map((source) => (
            <li
              key={source}
              className="rounded-full border border-border bg-surface-raised px-3 py-1 text-xs font-medium text-fg-muted"
            >
              {source}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-card border border-accent/30 bg-accent/10 p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-fg">Build a matchup report in a minute.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-fg-muted">
              Pick two clubs and get the season and recent-form comparison, expected starters, injuries, and a
              copy-ready export.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/scouting-report">Build scouting report</ButtonLink>
            <ButtonLink href="/signup" variant="secondary">
              Create free account
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
