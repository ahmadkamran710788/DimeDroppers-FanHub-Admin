// The tabs of a team's page, and their ?tab= value (the name in lowercase), so a reload or a copied link
// opens the same tab. Kept out of the client components so the route pages can read ?tab= on the server.

// Figma 3.4a's tab order: the team's schedule first, its game media last.
export const SCHOOL_TEAM_TABS = ["Schedule", "Players", "Staff", "Parents", "Followers", "Media"] as const;
export type SchoolTeamTab = (typeof SCHOOL_TEAM_TABS)[number];

export const TOURNAMENT_TEAM_TABS = ["Players", "Parents", "Staff", "Followers", "Stats", "Schedule"] as const;
export type TournamentTeamTab = (typeof TOURNAMENT_TEAM_TABS)[number];

export const tabSlug = (tab: string) => tab.toLowerCase();

// The tab a ?tab= value names, or undefined when it names none of `tabs`.
export function tabFromSlug<T extends string>(tabs: readonly T[], value: string | string[] | undefined): T | undefined {
  return typeof value === "string" ? tabs.find((t) => tabSlug(t) === value.toLowerCase()) : undefined;
}

// Puts the open tab in the address without a navigation, so a reload keeps it.
export function keepTabInUrl(tab: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("tab", tabSlug(tab));
  window.history.replaceState(null, "", url);
}
