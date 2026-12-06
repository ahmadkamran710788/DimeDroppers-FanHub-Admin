// Dates in a chosen IANA time zone (an offer's dates are set and shown in the offer's zone, not the viewer's).

// The US zones a store or an offer can use, west to east of the mainland, then Alaska and Hawaii.
export const US_TIME_ZONES = [
  { value: "America/New_York", label: "Eastern (New York)" },
  { value: "America/Chicago", label: "Central (Chicago)" },
  { value: "America/Denver", label: "Mountain (Denver)" },
  { value: "America/Phoenix", label: "Arizona (Phoenix)" },
  { value: "America/Los_Angeles", label: "Pacific (Los Angeles)" },
  { value: "America/Anchorage", label: "Alaska (Anchorage)" },
  { value: "Pacific/Honolulu", label: "Hawaii (Honolulu)" },
];

// "Central (Chicago)", or the zone itself when it isn't in the list ("America/Indiana/Indianapolis").
export const zoneLabel = (zone: string) => US_TIME_ZONES.find((z) => z.value === zone)?.label ?? zone;

// The list, plus `current` when the backend sent a zone the list doesn't have, so the field can show it.
export const zoneOptions = (current?: string | null) =>
  current && !US_TIME_ZONES.some((z) => z.value === current)
    ? [...US_TIME_ZONES, { value: current, label: current }]
    : US_TIME_ZONES;

// "Jan 10, 2027, 9:00 AM CST": a moment as the clock in `zone` shows it.
export function formatInZone(iso: string, zone: string, withTime = true): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(withTime && { hour: "numeric", minute: "2-digit", timeZoneName: "short" }),
  }).format(new Date(iso));
}

// The zone's offset from UTC at that moment, in minutes (-360 for Chicago in winter).
function offsetMinutes(zone: string, at: Date): number {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "longOffset" })
    .formatToParts(at)
    .find((part) => part.type === "timeZoneName")?.value;
  const match = name?.match(/GMT([+-])(\d{2}):?(\d{2})?/);
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3] ?? 0);
  return match[1] === "-" ? -minutes : minutes;
}

const pad = (n: number) => String(n).padStart(2, "0");

// "2027-01-10" + "09:00" read as the clock in `zone`, as an ISO string with that zone's offset
// ("2027-01-10T09:00:00-06:00"), which is what the API wants.
export function zonedToIso(date: string, time: string, zone: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const asUtc = Date.UTC(y, m - 1, d, hh, mm);
  // The offset on that day; checked again at the moment it gives, which settles a daylight-saving change.
  let offset = offsetMinutes(zone, new Date(asUtc));
  offset = offsetMinutes(zone, new Date(asUtc - offset * 60_000));
  const sign = offset < 0 ? "-" : "+";
  const abs = Math.abs(offset);
  return `${date}T${pad(hh)}:${pad(mm)}:00${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

// A moment as its date ("2027-01-10") and time ("09:00") on the clock in `zone`, to fill a form.
export function isoToZoned(iso: string, zone: string): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` };
}

// "March 2027" for a month that starts at this UTC moment (statement and invoice periods).
export const utcMonthLabel = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

const DAY_MS = 24 * 60 * 60 * 1000;
const isUtcMidnight = (date: Date) =>
  date.getUTCHours() === 0 && date.getUTCMinutes() === 0 && date.getUTCSeconds() === 0 && date.getUTCMilliseconds() === 0;
const utcDay = (date: Date, withYear: boolean) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    ...(withYear && { year: "numeric" }),
    timeZone: "UTC",
  }).format(date);

// A statement or invoice period (end exclusive, in UTC): "March 2027" for a whole month, otherwise its days, as
// for a statement closed early at the automatic-charge limit: "Dec 1 – Dec 4, 2026", "Dec 28, 2026 – Jan 3, 2027".
export function periodLabel(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const wholeMonth =
    isUtcMidnight(start) &&
    start.getUTCDate() === 1 &&
    end.getTime() === Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1);
  if (wholeMonth) return utcMonthLabel(startIso);
  // The end is exclusive: a period ending at midnight ends on the day before.
  const last = isUtcMidnight(end) && end.getTime() - start.getTime() >= DAY_MS ? new Date(end.getTime() - DAY_MS) : end;
  const sameYear = start.getUTCFullYear() === last.getUTCFullYear();
  if (sameYear && start.getUTCMonth() === last.getUTCMonth() && start.getUTCDate() === last.getUTCDate())
    return utcDay(start, true);
  return `${utcDay(start, !sameYear)} – ${utcDay(last, true)}`;
}
