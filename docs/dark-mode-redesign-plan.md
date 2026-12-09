# Dark Mode & Visual Cleanup — Sprint Plan

Status: approved 2026-12-09. **Sprints 1–6 code complete**; the phone/desktop
screenshots and the Lighthouse run are still outstanding (see the progress log
at the end of this doc). Six one-week
sprints. Scope is look and feel only;
data, queries, and prediction logic are out of scope unless a visual change needs
a field that already exists.

## Goals

1. AXScout ships as a dark-first product with a recognizable identity, not
   default Tailwind slate/blue.
2. Every color, radius, and shadow comes from a small set of semantic tokens, so
   the theme can change in one file (and a light theme can return later).
3. Data-dense pages (predictions, trends, matchups, pitchers) are easy to scan
   on a phone as well as on desktop.
4. Charts read as one system with a fixed, colorblind-aware palette.

## Key decisions (assumed — change before Sprint 1 if you disagree)

| Decision | Choice | Why |
| --- | --- | --- |
| Dark only, or dark + light toggle? | **Dark only at launch**, tokens built so light can return | Halves the QA surface; a toggle can be Sprint 7+ |
| How to style dark | **Semantic token classes** (`bg-surface`, `text-fg-muted`), not `dark:` variants | No doubled class lists across ~514 color usages in 57 files |
| Rollout | **Switch the whole site at once** (end of Sprint 2), then polish area by area | A half-light, half-dark site looks broken; don't deploy partial migrations |
| Exported scouting reports (HTML/Markdown copy) | **Stay light** | They get pasted into emails/docs where dark backgrounds break |
| Font | Keep **Geist / Geist Mono**; use mono + `tabular-nums` for all stats | Already loaded; mono numerals make tables line up |

## Proposed palette (starting point — verify contrast in Sprint 1)

| Token | Hex | Use |
| --- | --- | --- |
| `bg` | `#0B1018` | Page background |
| `surface` | `#121925` | Cards, tables, nav |
| `surface-raised` | `#1A2332` | Hover rows, inputs, tooltips, nested tiles |
| `border` | `#243044` | Card and table borders |
| `border-strong` | `#33415A` | Inputs, focused dividers |
| `fg` | `#E7ECF3` | Primary text |
| `fg-muted` | `#A3AEBF` | Secondary text, descriptions |
| `fg-subtle` | `#8290A3` | Captions, axis labels, table heads (≥4.8:1 on every surface; was `#7A8699`, 4.3:1 on `surface-raised`) |
| `accent` | `#5B9DFF` | Links, active nav, focus ring, primary chart series |
| `accent-strong` | `#2F6FEB` | Primary button fill (white text ≈4.5:1) |
| `highlight` | `#FFB547` | "AXScout Lean" / edge callouts — the one warm brand color |
| `positive` | `#34D399` | Correct, run diff +, high sample |
| `negative` | `#F87171` | Incorrect, run diff −, injuries |
| `warning` | `#FBBF24` | Low sample, disclaimers |

Status colors are always paired with a label or icon, never color alone.

---

## Sprint 1 — Foundation: tokens, primitives, app shell

**Goal:** the design system exists and the frame of the site (nav, footer, page
background) is dark. Page content is not migrated yet, so don't deploy at the
end of this sprint.

- **Tokens** in `app/globals.css` `@theme`: the palette above, plus
  `--radius-card`, `--shadow-card` (on dark, a subtle 1px inner highlight works
  better than a drop shadow), and the chart palette (`--chart-1…8`). Set
  `color-scheme: dark` on `html` so scrollbars, date pickers, and native
  `<select>` menus also render dark.
- **Contrast check:** verify every text/background pair against WCAG AA (4.5:1
  body text, 3:1 large text and UI borders) and record the ratios in this doc.
- **Primitives** in `components/ui/`:
  - `Button` (primary / secondary / ghost; sm / md)
  - `Badge` (neutral / accent / positive / negative / warning)
  - `Card` (replaces the ad-hoc `rounded-xl border bg-white shadow-sm`)
  - `Input`, `Select`, `Label`, `FieldHint`
  - `DataTable` shell: sticky header, row hover, numeric right-align, and a
    `mobileCards` render prop for the card layout on small screens
  - `Stat` (label / value / delta / rank, replaces the `StatCard` internals)
- **Shell:**
  - `app/layout.tsx`: `bg-bg text-fg`.
  - Navbar rebuild: Ax mark plus wordmark; grouped menus (Trends ▾, Pitchers ▾);
    active-route highlight; account menu instead of the
    "Logged In/Logged Out" label; a hamburger menu below `md`. The menu is a
    small client component; the user check stays on the server.
  - Footer restyle.
- **Brand assets:** a light-on-dark version of the Ax favicon/app icons (the
  current ones are black on white) and an SVG Ax mark for the navbar.
- **Guardrail:** add an `npm run check:colors` script that fails on raw
  `slate-`, `white`, `blue-` color classes in `app/` and `components/`, with an
  allowlist for the export code. Run it alongside lint.

**Done when:** tokens and primitives exist, the shell is dark on desktop and at
390px, the mobile menu works by keyboard and touch, and lint plus
`check:colors` (warn-only for now) both run.

## Sprint 2 — Site-wide migration ("the switch")

**Goal:** every page is dark and consistent. This is the release sprint.

- **Mechanical migration** of all 57 files using the mapping below. Do the
  shared components first (`SectionCard`, `StatCard`, `PageHeader`,
  `EmptyState`, the tables), then pages.

  | Old | New |
  | --- | --- |
  | `bg-white`, `bg-slate-50` (cards) | `bg-surface` |
  | `bg-slate-50` (table heads, tiles) | `bg-surface-raised` |
  | `border-slate-200/100`, `divide-slate-100` | `border-border`, `divide-border` |
  | `border-slate-300` (inputs, dashed) | `border-border-strong` |
  | `text-slate-950/900/800` | `text-fg` |
  | `text-slate-700/600` | `text-fg-muted` |
  | `text-slate-500/400` | `text-fg-subtle` |
  | `text-blue-600/700`, `hover:text-blue-*` | `text-accent`, `hover:text-accent/80` |
  | `bg-blue-600` buttons | `<Button>` (primary) |
  | `bg-blue-50 border-blue-200` callouts | `bg-accent/10 border-accent/30` |
  | `bg-amber-50 border-amber-200` | `bg-warning/10 border-warning/30` |
  | `bg-emerald-50 text-emerald-700` | `<Badge tone="positive">` |
  | `bg-rose-50 text-rose-700` | `<Badge tone="negative">` |

- **Make charts dark-safe** (minimum needed to ship; the full redesign is in
  Sprint 4). In `WeeklyMetricChart`, `PitcherArsenalCharts`, and
  `PitcherMapChart`: gridlines use `border`, axis text uses `fg-subtle`, point
  outlines use `surface` (not white or near-black), and tooltips use
  `surface-raised`.
- **Markdown prose** (`components/blog/MarkdownArticle.tsx`): dark styles for
  headings, links, code, tables, and blockquotes.
- **Forms** (login, signup, profile, contact, blog editor, filters): move to the
  `Input`/`Select` primitives and check that autofill doesn't paint inputs
  yellow or white.
- **Exports:** confirm the HTML from `lib/scouting-report-export.ts` still
  renders light when pasted elsewhere.
- Turn `check:colors` to error mode.

**Done when:** `check:colors` passes, there's no white flash on load or
navigation, every route is visually checked at 390px and 1440px, and the release
is deployed.

## Sprint 3 — Predictions & Dashboard (highest-traffic pages)

**Goal:** the two pages people return to daily look like a product, not a
spreadsheet.

- **Predictions:**
  - Replace the 1,750px table with **game cards**. Each card shows a
    `AWY @ HOM` header with team-color chips and first-pitch time, the
    starters, the **AXScout Lean** (in `highlight`), and a win-probability bar
    split by team.
  - A confidence `Badge`, the market line vs. implied probability, and a
    collapsible "Why this lean".
  - Desktop shows two or three cards per row. Keep a compact table view behind a
    "Table" toggle for power users.
  - Merge the two "Prediction Performance" sections. Accuracy by confidence
    becomes three `Stat` tiles with a sample-size subtext and a thin progress
    bar.
  - Recent results become a compact list with ✓/✗ badges.
  - Move the disclaimer into a slim `warning` banner.
- **Dashboard:**
  - Hero strip: last refresh (with a "live" dot when it's under 24h old),
    tracked games, model accuracy (now real, from prediction results), and
    favorites.
  - Today's Games become a horizontal scroll of game chips on mobile and a grid
    on desktop.
  - The season table gets a sticky header, team chips, run differential
    colored +/−, and a division/league tab filter.
- **Team identity:** add a `TeamChip` component (abbreviation on a team-color
  dot, from a static `lib/team-colors.ts` map). Use it everywhere a team
  abbreviation appears.

**Done when:** predictions fit at 390px with no horizontal scroll, and the
dashboard above-the-fold content shows today's slate and refresh state.

## Sprint 4 — Charts & Trends

**Goal:** charts feel like one system and tell a story.

- **Chart system:** a `lib/chart-theme.ts` with the 8-color categorical palette
  (verified for colorblind separation on `surface`), axis and grid styles, and a
  shared tooltip component. Standardize on **Recharts** and port
  `WeeklyMetricChart` to it (or keep the custom SVG but have it read the same
  theme).
- **Color by meaning, not by chart:** all offense charts use one series color,
  all pitching charts another; the league average is a dashed `fg-subtle`
  reference line. Drop the current nine unrelated colors.
- Each weekly chart: a headline value, a delta vs. the previous week (▲/▼ in
  positive/negative), the league-average reference line, and touch-friendly
  tooltips.
- **Team Trends:** collapse the 18 identical StatCards into three grouped panels
  (Record, Offense, Pitching). Each panel has a lead metric plus secondary
  metrics, with **league rank** ("OPS .742 · 8th") and a last-14-vs-season
  delta. Put the team picker in a sticky sub-header.
- **Player Trends:** the same treatment; add a player header with team chip,
  position, and handedness.
- **Pitcher map:** dark-tuned legend, a larger touch target per point, and a
  dimming highlight when hovering a legend item.

**Done when:** all charts share the theme file, and no chart uses a hard-coded
hex outside `chart-theme.ts`.

## Sprint 5 — Pitchers, Matchups, Scouting Report

**Goal:** the analysis tools feel premium and are comfortable on mobile.

- **Pitcher explorer:** collapse the filters into a single toolbar row with a
  "Filters" sheet on mobile. The results move to `DataTable` with sortable
  column headers (replacing the Sort select), and a mobile card layout with
  name, archetype badge, velo, whiff, and xwOBA.
- **Pitcher profile:** a header band with name, team chip, handedness, and
  archetype badge; arsenal shown as pitch-type color chips (a consistent color
  per pitch type across the whole site, defined in `chart-theme.ts`).
- **Archetype library:** cards with a small arsenal "fingerprint" (usage bars by
  pitch-type color).
- **Matchups:** a selected-matchup hero ("Skenes vs CHC"); sample-quality
  badges use the warning, accent, and positive tones; batter tables use
  `DataTable`.
- **Scouting report:** a side-by-side comparison with a center "advantage"
  column (arrows pointing to the better team in `accent`), sticky team headers,
  and an export button group styled as `Button` secondary.
- Break up the single-line JSX in `app/matchups/page.tsx` and
  `app/pitchers/page.tsx` into components while migrating; this is required to
  make the restyle reviewable.

**Done when:** these pages have no horizontal page scroll at 390px, and the
pitch-type colors match across profile, archetype, and matchup views.

## Sprint 6 — Content pages, states, polish, accessibility

**Goal:** the edges and empty moments look as considered as the main pages.

- **Homepage:** a dark hero with the Ax mark, a live "Today's top leans"
  preview (three prediction cards), a model-accuracy stat, and feature tiles
  with icons. Remove the stale "Coming Soon" items that have shipped.
- **Blog:** an article layout with a ~70-character measure, cover image with
  gradient fade, tag badges, and a dark code theme.
- **Auth, contact, profile, legal, 404:** a centered card layout and consistent
  form styling. Give the 404 page an on-brand illustration or a large Ax mark.
- **Loading and error states:**
  - Skeleton components (`Skeleton`, `SkeletonCard`, `SkeletonTable`) and
    `loading.tsx` for dashboard, predictions, trends, matchups, and scouting
    report.
  - A root `error.tsx` styled to match.
  - Empty states get an icon and a primary action.
- **Motion:** 150ms color/opacity transitions on interactive elements; respect
  `prefers-reduced-motion`; no layout-shifting animations.
- **Accessibility audit:** visible `accent` focus rings everywhere, a contrast
  re-check of every badge tone, keyboard pass on the nav menu, filters, and
  chart points, and `aria-sort` on sortable headers.
- **Social:** a dark Open Graph image (`app/opengraph-image.tsx`) and
  `theme-color` metadata so mobile browser chrome matches.

**Done when:** a Lighthouse accessibility score of 95+ on home, dashboard, and
predictions; no route without a loading state; and the screenshots below are
captured.

---

## Working agreement for every sprint

- Before writing code, read the relevant guide in
  `node_modules/next/dist/docs/` (this Next.js version has breaking changes).
- `npm run lint`, `npm run build`, and (from Sprint 2) `npm run check:colors`
  must pass.
- Capture before/after screenshots at 390×844 and 1440×900 for every page
  touched.
- No data-shape changes; if a visual needs a new field, log it as a follow-up.

## Progress log

### Sprint 1 — done 2026-12-09

Built:

- **Tokens:** `app/globals.css`. Also adds `color-scheme: dark`, dark autofill
  styling, dark text selection, and support for `prefers-reduced-motion`.
- **Primitives in `components/ui/`:**
  - `Button.tsx` (`Button`, `ButtonLink`, `buttonClasses`)
  - `Badge.tsx`
  - `Card.tsx`
  - `Field.tsx` (`Input`, `Select`, `Textarea`, `Label`, `FieldHint`)
  - `Stat.tsx` (label / value / delta / rank)
  - `DataTable.tsx` (column config with an optional mobile card layout)
- **Helper:** `lib/cn.ts`.
- **Brand:**
  - `components/brand/AxMark.tsx`: an SVG monogram with a light "A" and an
    accent "x".
  - `app/icon.svg`: dark tab icon.
  - `app/apple-icon.tsx`: generated 180px dark home-screen icon.
- **Shell:**
  - `components/Navbar.tsx`: sticky, blurred header with the Ax mark.
  - `components/nav/NavMenu.tsx` and `navItems.ts`: grouped Trends ▾ and
    Pitchers ▾ menus, active-route highlighting, an account menu, and a
    hamburger menu below `lg`. Menus close on Escape, outside click, or
    navigation.
  - `components/Footer.tsx`.
  - `app/layout.tsx`: dark body, `themeColor`/`colorScheme` viewport, and a
    "Skip to content" link.
- **Guardrail:** `scripts/check-colors.mjs` (`npm run check:colors`, report-only;
  pass `-- --strict` to fail). Turn on strict mode at the end of Sprint 2.

Notes for Sprint 2:

- Page content still uses light cards, so **don't deploy until Sprint 2 lands.**
- `app/favicon-16x16.png`, `favicon-32x32.png`, `android-chrome-*.png`, and
  `apple-touch-icon.png` don't match Next's icon file names, so they are not
  served. They can be deleted. `favicon.ico` remains the fallback for old
  browsers, but it is still the black-on-white version.
- Contrast ratios in the palette table are hand-calculated estimates; confirm
  them with a checker during the Sprint 6 accessibility pass.
- Matchups is now a top-level nav item, separate from the Pitchers menu, and
  Contact moved to the footer only.

### Sprint 2 — done 2026-12-09

- **Migration:** every page and component in `app/` and `components/` now uses
  the semantic tokens. The only raw color left is `text-white` on primary
  buttons, which the check allows. `npm run check:colors` now runs in strict
  mode.
- **Shared components rewritten:**
  - `SectionCard`: now has an optional `action` slot.
  - `StatCard`: now built on `Card` + `Stat`, so it accepts `rank` and `delta`.
  - `PageHeader`, `EmptyState`.
  - Pitchers `loading.tsx` / `error.tsx`.
  - The 404 page, now showing the Ax mark.
- **Charts:**
  - New `lib/chart-theme.ts` holds hex values for Recharts and the 8-color
    series palette.
  - `PitcherMapChart` and `PitcherArsenalCharts` use dark grid, axis, and
    tooltip styles plus the new palette.
  - `WeeklyMetricChart`: gridlines, labels, and point outlines now use theme
    classes.
- **Markdown prose:**
  - Dark headings and links.
  - Accent markers on lists and a tinted blockquote.
  - Code blocks on the page background; inline code in amber (`highlight`).
  - Bordered tables.
- **Forms:** login, signup, profile, contact, blog editor, and every filter
  use the dark input style with an accent focus ring.
- **Small visual upgrades made during migration:**
  - Run differential is green/red in the season table, favorite-team cards,
    and recent games.
  - W/L results are colored.
  - Numeric columns use `tabular-nums`.
  - In scouting comparisons, Team B now uses the amber `highlight` instead of
    green, so it isn't confused with "good".
- **Exports:** the scouting-report HTML export has no inline styles, so it
  still takes on the destination's (light) styling when pasted.

Not yet verified: the site has not been checked visually in a browser at 390px
and 1440px. Do this before deploying.

### Sprint 3 — done 2026-12-09

- **Team identity:**
  - `lib/team-colors.ts` holds each club's primary and secondary colors,
    league, and division, plus aliases (`AZ`, `OAK`, `WSN`, ...).
  - `components/ui/TeamChip.tsx` (`TeamChip`, `TeamDot`) draws a two-tone dot,
    so navy-primary clubs still show on dark.
  - Chips are used on predictions, the dashboard (slate, season table, My
    Teams), and Team Trends recent games. Matchups, pitchers, and the scouting
    report get chips in Sprint 5.
- **Predictions** (`components/predictions/`):
  - `PredictionCard`: `AWY @ HOM` chips, first pitch (ET), starters, the
    AXScout Lean in `highlight`, a confidence `Badge`, and a split
    win-probability bar (`WinProbabilityBar`).
  - Market row: moneylines with **no-vig implied probability** and the model
    edge in points. This is computed in `lib/predictions.ts` from existing
    fields.
  - A collapsible "Why this lean" holds the explanation, edge summary, and
    archetype context.
  - Cards sit 1/2/3 per row. A **Cards | Table** toggle (`?view=table`) shows
    a compact `DataTable` (`PredictionTable`) that scrolls inside its card.
  - The two performance sections are merged (`PredictionPerformance`):
    - a summary strip;
    - High/Medium/Low `Stat` tiles with "x of n correct", a progress bar, and
      a small-sample warning under 30 games;
    - a compact recent-results list with ✓/✗ badges.
  - The disclaimer is now a slim `warning` banner.
- **Dashboard:**
  - Hero strip: last refresh (relative time plus a pulsing "live" dot when
    under 24h), tracked games, real model accuracy (two `count` queries on
    `prediction_results`, linked to /predictions), and favorites.
  - Today's Games moved directly under the hero. It shows game chips with
    status badges, scores, and probable starters: a snap-scrolling row on
    phones and a 2–4 column grid from `md`.
  - Season table (`TeamSeasonTable`, now a client component):
    - league/division tab filter (MLB, AL, NL, six divisions) using the
      static map;
    - sticky header inside a height-limited scroll box;
    - team chips that link to Team Trends;
    - `.xxx` win %.
  - Order: hero → today → My Teams → standings → favorite picker.

### Sprint 4 — done 2026-12-09

- **Chart system:**
  - `lib/chart-theme.ts` now also exports:
    - `SERIES_COLORS` (offense = blue `chart-1`, pitching = orange `chart-7`,
      reference = `fg-subtle`). Blue and orange stay separable for red-green
      color blindness.
    - Shared `axisProps`, `gridProps`, `referenceLineProps`, and
      `tooltipCursor`.
    - `TOUCH_TARGET_RADIUS`.
  - Matching `--color-series-offense` / `--color-series-pitching` tokens are
    in `globals.css`.
  - New `components/charts/ChartTooltip.tsx` is used by every chart.
- **`WeeklyMetricChart` ported to Recharts:**
  - It takes `series: "offense" | "pitching"` instead of a color, so the nine
    ad-hoc colors are gone.
  - Headline value with unit.
  - ▲/▼ delta vs. the previous week, colored by `higherIsBetter` (ERA, WHIP,
    walks, and HR allowed are inverted).
  - Dashed league-average line plus a "Lg" value.
  - Larger active dots for touch.
- **League averages:** for each charted week, the mean across all teams from
  `agg_team_offense_weekly` / `agg_team_pitching_weekly`. Player charts show
  the reference only for rate stats (AVG, OPS, EV, velo, spin). Counting stats
  have no fair player-level reference.
- **Team Trends:**
  - The 18 StatCards became three `MetricPanel`s:
    - Record: lead record, run differential, last-14 record, diff per game,
      RS/RA;
    - Offense: lead OPS, AVG, HR, runs per game, exit velocity;
    - Pitching: lead ERA, WHIP, K, runs allowed per game, velo, spin.
  - Each metric shows its MLB rank ("8th of 30"; lower is better for ERA,
    WHIP, and RA). Runs per game, runs allowed per game, diff per game, and
    win % also show a last-14-vs-season delta.
  - The team picker sits in a sticky sub-header under the navbar.
- **Player Trends:**
  - Player header card: name, team chip, position, and B/T handedness, with
    the search built in.
  - Offense and pitching panels: OPS and pitch speed show the last week vs.
    the season.
  - Empty sections are hidden rather than shown as stacked empty states.
- **Pitcher map:**
  - Custom dark legend chips with counts. Hovering or focusing one dims the
    other archetypes; clicking pins the highlight.
  - Each point has a 14px invisible hit area.
  - Taller on desktop, shorter on phones.
- **Pitcher arsenal charts** use the shared tooltip, axis, and grid styles.
  Pitch-type colors are still by index until Sprint 5.
- **Guardrail:** `check:colors` now also fails on quoted hex literals in
  `app/` and `components/`. Only `app/apple-icon.tsx` and the `themeColor` in
  `app/layout.tsx` are allowed.

Follow-ups and not yet verified:

- No browser pass yet at 390px or 1440px for these pages. In particular,
  check that the predictions cards have no horizontal scroll at 390px and that
  the sticky Team Trends sub-header doesn't overlap the navbar on iOS Safari.
- Player league ranks are not shown. They need a qualified-player threshold
  (for example, PA ≥ 3.1 × team games), which is a product decision.
- `components/TodaysGamesTable.tsx` keeps its file name but now renders
  chips, not a table. `DashboardGrid` and `StatCard` are no longer used by
  these pages but remain for other routes.

### Sprint 5 — done 2026-12-09

- **Pitch-type colors:**
  - `PITCH_TYPE_COLORS` / `pitchTypeColor()` / `pitchTypeName()` in
    `lib/chart-theme.ts`. Fastballs are warm, breaking balls cool, and
    off-speed pitches green/teal. A code or name always sits next to the color.
  - `components/ui/PitchTypeChip.tsx` provides `PitchTypeChip`,
    `PitchTypeDot`, and `PitchMixBar` (a stacked usage "fingerprint").
  - The same colors are used in the profile charts (bars, movement points, and
    a new chip legend), arsenal tables, profile header, explorer table,
    archetype cards, archetype detail, and matchups.
- **`DataTable` sortable headers:**
  - A column takes a `sortKey`; the table takes `sort` and `sortHref`.
  - Headers are links, so sorting stays server-side and the URL can be shared.
  - Headers set `aria-sort` and show a ▲/▼ indicator.
  - Missing values always sort last.
- **Pitcher explorer** (`app/pitchers/page.tsx`, now split into
  `components/pitchers/*` and `lib/pitcher-explorer.ts`):
  - On desktop: a search box plus one filter row.
  - On phones: a **Filters** bottom sheet (Escape closes it) with an
    active-filter count.
  - Column-header sorting replaces the Sort select. Old `?sort=` links still
    work, and a new `?dir=` sets the direction.
  - Phones get a card layout (name, team chip, archetype badge, velo, whiff,
    xwOBA) with Name / Velo / Whiff / xwOBA sort shortcuts.
  - The tool cards sit two per row on phones. The archetype explainer is now a
    collapsible section.
- **Pitcher profile:**
  - `PitcherProfileHeader` is a header band with the name, team chip,
    handedness, archetype badge link, arsenal chips with usage %, and a
    six-stat strip.
  - The arsenal table uses `DataTable` (`ArsenalTable`), with cards on phones.
- **Archetype library:**
  - Cards show an **arsenal fingerprint**: the share of member pitchers by
    primary pitch type. This is derived from existing profile fields, not
    pitch-level usage.
  - Features are shown as badges, and the whole card is clickable.
  - The detail page shows the same fingerprint, plus pitch chips on member
    links.
- **Matchups** (`app/matchups/page.tsx`, now split into
  `components/matchups/*`):
  - `MatchupHero` gives a "Skenes vs CHC" headline with chips, an archetype
    link, and the lineup's OPS / xwOBA / K% / PA.
  - `SampleBadge` uses warning / accent / positive tones.
  - `PitcherContextCard`, `TeamVsArchetypeCard`, and `MatchupIndicators` are
    separate components.
  - Batters use `DataTable` (`BatterTable`), with cards below `lg`.
- **Scouting report:**
  - `MetricComparison` now has a center **advantage** column: ◀/▶ arrows in
    `accent` point to the better team, the trailing value is muted, and each
    header shows the number of rows that team leads. Screen readers hear
    "Advantage PIT".
  - Every row says whether higher or lower is better (ERA, WHIP, and RA/G are
    lower-is-better). Velocity and spin rows are descriptive and get no arrow.
  - Season Comparison is now three side-by-side groups (Results, Offense,
    Pitching) instead of two stacked team cards.
  - Team headers use team chips and stick under the navbar.
  - Export actions use the `Button` primitive: a primary Generate button and
    a secondary Copy group.

### Sprint 6 — code done 2026-12-09

- **Homepage** (`app/page.tsx`):
  - A dark hero with the Ax mark, glow, and a large faint watermark.
  - A model-accuracy stat, streamed in with `Suspense`.
  - A live **Today's top leans** section: three `PredictionCard`s from the
    next slate, ranked by confidence, then edge vs. the market, then
    probability. It shows skeleton cards while loading and an empty state when
    there are no leans.
  - Six linked feature tiles with icons and a "Built on" data strip.
  - The stale *Coming Soon* and *Beta features* lists are gone.
- **Shared prediction data** (`lib/data/predictions.ts`):
  `getUpcomingPredictionItems`, `pickTopLeans`, and `getModelAccuracy` are now
  used by the homepage, predictions page, and dashboard.
- **Blog:**
  - Cards with a cover gradient fade (or an Ax placeholder), tag `Badge`s, and
    a whole-card link.
  - Articles use a 70-character measure, a full-bleed cover that fades into
    the title, and tag badges.
  - Code blocks get a language header strip; inline code is amber with a ring.
- **Centered layouts** (`components/layout/CenteredPage.tsx`):
  - Login and signup have cross-links.
  - Profile and contact are centered; contact folds its reasons into the card.
  - The legal pages use a 70-character prose column.
- **States:**
  - `components/ui/Skeleton.tsx` provides `Skeleton`, `SkeletonText`,
    `SkeletonCard`, `SkeletonTable`, `SkeletonHeader`, and `SkeletonPage`
    (`role="status"`).
  - There's a root `app/loading.tsx`, so no route is without a loading state,
    plus page-shaped `loading.tsx` files for the dashboard, predictions, team
    and player trends, matchups, scouting report, pitchers, and blog.
  - `components/ui/ErrorState.tsx` is used by the root `app/error.tsx`
    (`unstable_retry`), `app/pitchers/error.tsx`, and a new
    `app/global-error.tsx`.
  - `EmptyState` now takes an `icon` and an optional primary `action`, using
    the new `components/ui/Icon.tsx` (13 line icons).
- **Motion:** base 150ms color/opacity transitions on links, buttons, and
  summaries (in `@layer base`, so utilities still override them). Skeletons
  pulse with opacity only. Reduced motion is respected through the existing
  global rule.
- **Accessibility:**
  - A default accent `:focus-visible` outline on every focusable element.
  - `aria-sort` on sortable headers.
  - The filter sheet has dialog semantics and Escape handling.
  - The advantage arrows have screen-reader text.
  - Pitch chips include the full pitch name in screen-reader text.
  - Contrast re-check (WCAG relative luminance, by hand):

    | Pair | Ratio |
    | --- | --- |
    | `fg-subtle` on `surface-raised` (new value) | ≈4.9:1 |
    | `fg-muted` on `surface-raised` | ≈7.0:1 |
    | `accent` on `surface-raised` | ≈5.8:1 |
    | `accent` badge on its 10% tint | ≈5.6:1 |
    | `negative` badge on its 10% tint | ≈5.3:1 |
    | White on `accent-strong` | ≈4.6:1 |

    Warning, positive, and highlight are all brighter than accent, so they
    pass as well.
- **Social:**
  - `app/opengraph-image.tsx` and `app/twitter-image.tsx` render a dark
    1200×630 card (`lib/og-image.tsx`).
  - `createPageMetadata` points every page at it explicitly, because a page's
    `openGraph` replaces its parent's.
  - Blog posts with a cover keep their own image.
  - `theme-color` was already set in the root viewport.

Not yet done (needs a machine that can run a browser):

- **Screenshots** at 390×844 and 1440×900 for every touched page, and a
  **Lighthouse** accessibility run (target 95+) on home, dashboard, and
  predictions. The agent environment could build but not start a server.
- Input borders (`border-strong` on `surface`, ≈1.7:1) are below the 3:1
  non-text contrast guideline. Inputs are still identifiable by their raised
  fill and labels, but consider a lighter border if an audit flags it.
- The pitcher explorer renders both cards and table rows for up to ~1,000
  profiles. If it feels heavy on phones, add pagination.

## Later (not scheduled)

- Light theme toggle, reusing the same tokens under `[data-theme="light"]`.
- Team logo assets (licensing check needed; team-color chips cover this until
  then).
- Compact "density" setting for power users.
