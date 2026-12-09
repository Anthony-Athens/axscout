export type NavLinkItem = {
  label: string;
  href: string;
  description?: string;
  /** Custom active-route test; defaults to exact match or a nested path. */
  match?: (pathname: string) => boolean;
};

export type NavGroup = {
  label: string;
  items: NavLinkItem[];
};

export type NavEntry = NavLinkItem | NavGroup;

export function isGroup(entry: NavEntry): entry is NavGroup {
  return "items" in entry;
}

export function isActive(item: NavLinkItem, pathname: string) {
  if (item.match) return item.match(pathname);
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function isGroupActive(group: NavGroup, pathname: string) {
  return group.items.some((item) => isActive(item, pathname));
}

const isPitcherProfile = (pathname: string) => /^\/pitchers\/\d+/.test(pathname);

export const NAV_ENTRIES: NavEntry[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Predictions", href: "/predictions" },
  {
    label: "Trends",
    items: [
      { label: "Team Trends", href: "/trends/team", description: "Season, rolling form, weekly Statcast" },
      { label: "Player Trends", href: "/trends/individual", description: "Hitter and pitcher weekly trends" },
    ],
  },
  {
    label: "Pitchers",
    items: [
      {
        label: "Pitcher Explorer",
        href: "/pitchers",
        description: "Search and filter pitcher profiles",
        match: (pathname) => pathname === "/pitchers" || isPitcherProfile(pathname),
      },
      { label: "Archetype Library", href: "/pitchers/archetypes", description: "How pitchers are grouped" },
      { label: "Pitcher Map", href: "/pitchers/map", description: "Similarity space by archetype" },
    ],
  },
  { label: "Matchups", href: "/matchups" },
  { label: "Scouting Report", href: "/scouting-report" },
  { label: "Blog", href: "/blog" },
];
