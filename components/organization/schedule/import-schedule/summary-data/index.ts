import type { ScrapedSchool } from "@/components/common/schedule-preview-modal";
import type { IcsSourceId } from "@/components/organization/schedule/import-schedule/data";

// One game as read from a file or a calendar feed; every field may be missing.
export interface ParsedEvent {
  start?: string | null;
  title?: string | null;
  opponent?: string | null;
  location?: string | null;
  homeAway?: string | null;
}

// Where the summarised games came from: an uploaded file, a calendar link or the tournament platform's API.
export interface SummarySource {
  label: string;
  logo: IcsSourceId | "file";
}

// What the Import summary describes. `events` is null when the source gives no games to count (the Exposure
// API syncs on the backend).
export interface ImportSummaryData {
  source: SummarySource;
  events: ParsedEvent[] | null;
  sport: string | null;
  season: string | null;
  syncType: string;
}

// The Import summary's values, "—" where the source doesn't say.
export interface SummaryValues {
  quality: { percent: number; text: string };
  source: string;
  sport: string;
  season: string;
  totalGames: string;
  dateRange: string;
  locations: string;
  syncType: string;
}

const NONE = "—";

const formatDate = (t: number) =>
  new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const filled = (v: string | null | undefined) => !!v && v.trim().length > 0;

const timeOf = (e: ParsedEvent) => (e.start ? new Date(e.start).getTime() : NaN);

const HOME_AWAY_LABEL: Record<string, string> = { home: "Home", away: "Away", neutral: "Neutral" };

// Data Quality Score: the share of the facts a game needs that the source gave (a date, who it's against,
// where it is). The backend doesn't score files yet, so it's worked out from the parsed games here.
function qualityOf(events: ParsedEvent[]): { percent: number; text: string } {
  if (events.length === 0) return { percent: 0, text: NONE };
  const found = events.reduce(
    (sum, e) =>
      sum +
      (Number.isNaN(timeOf(e)) ? 0 : 1) +
      (filled(e.opponent) || filled(e.title) ? 1 : 0) +
      (filled(e.location) || filled(e.homeAway) ? 1 : 0),
    0
  );
  const percent = Math.round((found / (events.length * 3)) * 100);
  const grade = percent >= 90 ? "Excellent" : percent >= 75 ? "Good" : percent >= 50 ? "Fair" : "Poor";
  return { percent, text: `${percent}% ${grade}` };
}

// "3 (Home, Away, Neutral)" from the games' home/away sides, else the number of venues named.
function locationsOf(events: ParsedEvent[]): string {
  const sides = ["home", "away", "neutral"].filter((side) =>
    events.some((e) => e.homeAway?.toLowerCase() === side)
  );
  if (sides.length > 0) return `${sides.length} (${sides.map((s) => HOME_AWAY_LABEL[s]).join(", ")})`;
  const venues = new Set(events.map((e) => e.location?.trim().toLowerCase()).filter(Boolean));
  if (venues.size === 0) return NONE;
  return `${venues.size} ${venues.size === 1 ? "venue" : "venues"}`;
}

export function summaryValues(data: ImportSummaryData | null): SummaryValues {
  const events = data?.events ?? null;
  const times = (events ?? []).map(timeOf).filter((t) => !Number.isNaN(t));
  const first = times.length > 0 ? Math.min(...times) : null;
  const last = times.length > 0 ? Math.max(...times) : null;
  // A season the source didn't name is read off the games' dates: "2026-2027", or "2026" inside one year.
  const derivedSeason =
    first !== null && last !== null
      ? new Date(first).getFullYear() === new Date(last).getFullYear()
        ? `${new Date(first).getFullYear()}`
        : `${new Date(first).getFullYear()}-${new Date(last).getFullYear()}`
      : null;

  return {
    quality: events ? qualityOf(events) : { percent: 0, text: NONE },
    source: data?.source.label ?? NONE,
    sport: data?.sport || NONE,
    season: data?.season || derivedSeason || NONE,
    totalGames: events ? `${events.length} ${events.length === 1 ? "Game" : "Games"}` : NONE,
    dateRange: first !== null && last !== null ? `${formatDate(first)} - ${formatDate(last)}` : NONE,
    locations: events ? locationsOf(events) : NONE,
    syncType: data?.syncType ?? NONE,
  };
}

// An uploaded file: the scrape endpoint has already saved its games to the organisation.
export function summaryFromFile(school: ScrapedSchool): ImportSummaryData {
  return {
    source: { label: "Uploaded file", logo: "file" },
    events: (school.scheduleEvents ?? []).map((e) => ({
      start: e.start,
      title: e.title,
      opponent: e.opponent,
      location: e.location,
      homeAway: e.homeAway,
    })),
    sport: school.sportsType,
    season: school.season,
    syncType: "One-time import",
  };
}
