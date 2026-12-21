// A school game's real start. `start` is the venue's wall-clock time written with a "Z" (not a real UTC instant);
// `utcTime` is the true instant, so the viewer sees the game in their own time. Older rows have no `utcTime`. An
// all-day game keeps its date as written.
export const gameStart = (game: { start: string; utcTime?: string | null; isAllDay?: boolean }) =>
  (!game.isAllDay && game.utcTime) || game.start;

// Its end, moved by the same amount as the start (`end` is wall-clock time too).
export function gameEnd(game: { start: string; end: string | null; utcTime?: string | null; isAllDay?: boolean }): string | null {
  if (!game.end) return null;
  const shift = new Date(gameStart(game)).getTime() - new Date(game.start).getTime();
  const end = new Date(new Date(game.end).getTime() + (Number.isNaN(shift) ? 0 : shift));
  return Number.isNaN(end.getTime()) ? game.end : end.toISOString();
}

// Date parts for a game's date column, e.g. { day: 3, month: "SEP", weekday: "THU" }.
export function parseGameDate(iso: string): { day: number; month: string; weekday: string } {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return { day: 0, month: "---", weekday: "---" };
  return {
    day: d.getDate(),
    month: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    weekday: d.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase(),
  };
}

// Kick-off time plus the viewer's time zone city, e.g. { time: "10:00 PM", tz: "Karachi" }.
export function formatTime(iso: string, isAllDay: boolean): { time: string; tz: string } {
  if (isAllDay) return { time: "All Day", tz: "" };
  const d = new Date(iso);
  if (isNaN(d.getTime())) return { time: "---", tz: "" };
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone.split("/").pop() ?? "";
  return { time, tz };
}

// ─── Venue time (Schedule redesign: "Time (ET)") ────────────────────────────────────────────────────────────────
// Games read in the venue's own time, as fans and staff think of them. `start` is the venue's wall-clock time
// written with a "Z", so reading it in UTC gives the venue's date and time whatever the viewer's zone.

type VenueTimed = { start: string; utcTime?: string | null; isAllDay?: boolean; timezone?: string | null };

// The venue date as a Date whose UTC fields are the venue's calendar date (read with getUTC*).
export const venueDate = (game: { start: string }) => new Date(game.start);

// Date block parts, e.g. { day: "11", month: "JAN", weekday: "MON" }.
export function venueDateParts(game: { start: string }): { day: string; month: string; weekday: string } {
  const d = venueDate(game);
  if (Number.isNaN(d.getTime())) return { day: "–", month: "---", weekday: "---" };
  const part = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", { ...o, timeZone: "UTC" }).toUpperCase();
  return { day: String(d.getUTCDate()), month: part({ month: "short" }), weekday: part({ weekday: "short" }) };
}

// "1:00 PM" in the venue's time; "All day" for an all-day game.
export function venueTime(game: VenueTimed): string {
  if (game.isAllDay) return "All day";
  const d = venueDate(game);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
}

// "YYYY-MM-DD" of the venue date, to compare game days with each other and with today.
export const venueDayKey = (game: { start: string }) => game.start.slice(0, 10);

// Whether US daylight saving time is on at this instant (2nd Sunday of March to 1st Sunday of November).
function isUsDst(d: Date): boolean {
  const y = d.getUTCFullYear();
  const sundayOnOrAfter = (month: number, day: number) => day + ((7 - new Date(Date.UTC(y, month, day)).getUTCDay()) % 7);
  const start = Date.UTC(y, 2, sundayOnOrAfter(2, 8), 7);
  const end = Date.UTC(y, 10, sundayOnOrAfter(10, 1), 6);
  return d.getTime() >= start && d.getTime() < end;
}

const US_ZONES_STANDARD: Record<number, string> = { [-5]: "ET", [-6]: "CT", [-7]: "MT", [-8]: "PT", [-9]: "AKT", [-10]: "HT" };
const US_ZONES_DST: Record<number, string> = { [-4]: "ET", [-5]: "CT", [-6]: "MT", [-7]: "PT", [-8]: "AKT", [-10]: "HT" };

// The venue's zone, e.g. "ET": the backend's `timezone` when it sends one, else worked out from the gap between the
// wall-clock `start` and the real `utcTime`. Null when it can't be told (an all-day game or an older row).
export function venueZone(game: VenueTimed): string | null {
  if (game.timezone) return game.timezone;
  if (game.isAllDay || !game.utcTime) return null;
  const utc = new Date(game.utcTime);
  const offsetHours = (new Date(game.start).getTime() - utc.getTime()) / 3_600_000;
  if (Number.isNaN(offsetHours)) return null;
  // Older rows wrote the same instant into both fields; that says nothing about the zone.
  if (offsetHours === 0) return null;
  const zone = (isUsDst(utc) ? US_ZONES_DST : US_ZONES_STANDARD)[offsetHours];
  return zone ?? `UTC${offsetHours > 0 ? "+" : ""}${offsetHours}`;
}
