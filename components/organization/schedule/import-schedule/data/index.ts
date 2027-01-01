import { routes } from "@/utils/routes";

// Which Import schedule screen to show, by the organisation's type (/me organizationType): Figma 2.5a School,
// 2.5b League, 2.5c Tournament, 2.5d Club team.
export type ImportVariant = "school" | "league" | "tournament" | "club-team";

// /me sends the type's label ("School", "League", "Club Team", "Tournament"); sign-up codes ("CLUB_TEAM") read
// the same. Anything else is a school, as orgKindOf treats it. Null when there is no type to read.
export function importVariantOf(organizationType: string | null | undefined): ImportVariant | null {
  if (!organizationType) return null;
  const type = organizationType.toLowerCase().replace(/[^a-z]/g, "");
  if (type === "tournament") return "tournament";
  if (type === "league") return "league";
  if (type === "clubteam" || type === "club") return "club-team";
  return "school";
}

// The line under the page title.
export const PAGE_DESCRIPTION: Record<ImportVariant, string> = {
  school: "Bring in your games and events to power your Fan Hub.",
  league: "Connect your league platform to bring in your games.",
  tournament: "Connect your tournament platform to bring in schedules for each tournament.",
  "club-team": "Upload your schedule or connect the league platform your club uses.",
};

// Platforms that publish a public .ics calendar link.
export type IcsSourceId = "gamechanger" | "teamsnap" | "sportsengine" | "leagueapps" | "exposure";

interface IcsSource {
  // Shown in messages and the Import summary's Schedule Source.
  name: string;
  // Sent as `platform` to the import endpoint.
  platform: string;
  // Reads the feed before it's imported. The backend has one for GameChanger, TeamSnap, SportsEngine and
  // LeagueApps; Exposure has none for an organisation yet, so its link can be typed but not imported.
  previewEndpoint?: string;
}

export const ICS_SOURCES: Record<IcsSourceId, IcsSource> = {
  gamechanger: { name: "GameChanger", platform: "GameChanger", previewEndpoint: routes.api.icsGameChanger },
  teamsnap: { name: "TeamSnap", platform: "TeamSnap", previewEndpoint: routes.api.icsTeamSnap },
  sportsengine: { name: "SportsEngine", platform: "SportsEngine", previewEndpoint: routes.api.icsSportsEngine },
  leagueapps: { name: "LeagueApps", platform: "LeagueApps", previewEndpoint: routes.api.icsLeagueApps },
  exposure: { name: "Exposure Events", platform: "Exposure" },
};

// Whether a calendar link looks right for its platform (drives the green check). A SportsEngine feed is on
// sportngin.com and often a webcal:// link without a .ics suffix, so it only needs the domain; TeamSnap takes
// any https link or .ics file; the others need an https .ics link.
export function isValidIcsUrl(sourceId: IcsSourceId, value: string): boolean {
  const url = value.trim().toLowerCase();
  if (!url) return false;
  if (sourceId === "sportsengine") return url.includes("sportngin") || url.includes("sportsengine");
  if (sourceId === "teamsnap") return url.startsWith("https://") || url.endsWith(".ics");
  return isIcsLink(url);
}

// The layout's cards per organisation type, top to bottom.
export const ICS_ROWS: Partial<Record<ImportVariant, IcsSourceId[]>> = {
  league: ["gamechanger", "teamsnap", "sportsengine", "leagueapps"],
  tournament: ["exposure", "leagueapps"],
};

// Club team: one link, with its platform picked from a dropdown.
export const CLUB_PLATFORM_OPTIONS: { label: string; value: IcsSourceId }[] = [
  { label: "GameChanger", value: "gamechanger" },
  { label: "TeamSnap", value: "teamsnap" },
  { label: "SportsEngine", value: "sportsengine" },
  { label: "LeagueApps", value: "leagueapps" },
];

// School: athletic platforms to connect (Figma "Connector" rows), each by an API key or a calendar link. No
// backend integration exists yet.
export type SchoolConnectorId = "arbiter" | "rank-one";
export type ConnectionType = "api" | "ics";

export const SCHOOL_CONNECTORS: { id: SchoolConnectorId; name: string; defaultType: ConnectionType }[] = [
  { id: "arbiter", name: "Arbiter", defaultType: "api" },
  { id: "rank-one", name: "Rank One", defaultType: "ics" },
];

// Figma's "Connection type" dropdown.
export const CONNECTION_TYPE_OPTIONS: { label: string; value: ConnectionType }[] = [
  { label: "API", value: "api" },
  { label: "ICS Link", value: "ics" },
];

// An https link to an .ics file (drives the green check).
export function isIcsLink(value: string): boolean {
  const url = value.trim().toLowerCase();
  return url.startsWith("https://") && url.endsWith(".ics");
}

// File types the upload takes (the scrape endpoint reads the file and saves its games).
export const UPLOAD_EXTENSIONS = ["csv", "pdf", "jpg", "jpeg", "png"] as const;
export const UPLOAD_ACCEPT = ".csv,.pdf,.jpg,.jpeg,.png";

// "Download CSV Template": the columns a schedule file is read by, with one example game. There is no template
// on the backend, so it's built here.
const CSV_TEMPLATE = [
  "Date,Time,Opponent,Home/Away,Location,Notes",
  "2026-11-15,7:00 PM,Central High,Home,Main Gym,",
].join("\n");

export function downloadCsvTemplate() {
  const url = URL.createObjectURL(new Blob([`${CSV_TEMPLATE}\n`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "schedule-template.csv";
  link.click();
  // After the click has started the download.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
